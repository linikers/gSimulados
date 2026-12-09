import { Request, Response } from "express";
import { PdfSource } from "../models/PdfSource";
import { ExtractedQuestion } from "../models/ExtractedQuestion";
import { extractQuestionsFromPdf } from "../services/gemini-vision.service";
import { DriveService } from "../services/drive.service";
import { Question } from "../models/Question";
import { GeminiAuditService } from "../services/gemini-audit.service";
import { AuditLog } from "../models/AuditLog";
import { publicarPaginasDoPdf } from "../services/question-image.service";
import { precisaRevisaoImagem } from "../services/image-bbox.service";


export class PdfExtractionController {
  // Listar PDFs
  static async listPdfs(req: Request, res: Response) {
    try {
      const { vestibularCodigo, status } = req.query;

      const filter: any = {};
      if (vestibularCodigo) filter.vestibularCodigo = vestibularCodigo;
      if (status) filter.status = status;

      const pdfs = await PdfSource.find(filter)
        .populate("driveConfigId")
        .sort({ createdAt: -1 });

      res.json(pdfs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Extrair questões de um PDF
  static async extractFromPdf(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const pdfSource = await PdfSource.findById(id);
      if (!pdfSource) {
        return res.status(404).json({ error: "PDF não encontrado" });
      }

      // Atualizar status
      await PdfSource.findByIdAndUpdate(id, { status: "processing" });

      console.log(
        `[Extração] Iniciando extração direta do PDF ${pdfSource.driveFileId}...`
      );

      // 1. Obter Buffer do PDF
      const pdfBuffer = await DriveService.downloadFile(pdfSource.driveFileId);
      console.log(
        `[Extração] Download concluído. Tamanho: ${pdfBuffer.length} bytes`
      );

      // 2. Extrair com Gemini (Passando o PDF diretamente)
      console.log(`[Extração] Enviando PDF diretamente para o Gemini...`);
      const extractionResult = await extractQuestionsFromPdf(
        pdfBuffer,
        pdfSource.vestibularCodigo
      );
      console.log(`[Extração] Resposta do Gemini recebida.`);

      // 3. Trava anti-regressão.
      //
      // O modelo é errático: já devolveu 2 questões para um PDF que já tinha 50
      // extraídas. Reprocessar é útil para melhorar, nunca para piorar — então
      // se a extração nova vier MENOR que a que já está no banco, mantemos a
      // existente.
      const pendentesAtuais = await ExtractedQuestion.countDocuments({
        pdfSourceId: id,
        status: "pending",
      });

      if (pendentesAtuais > extractionResult.questoes.length) {
        console.warn(
          `[Extração] nova extração trouxe ${extractionResult.questoes.length} questões, ` +
            `mas já existem ${pendentesAtuais} — mantendo as atuais (anti-regressão).`,
        );
        await PdfSource.findByIdAndUpdate(id, {
          status: "completed",
          questoesExtraidas: pendentesAtuais,
        });
        return res.json({
          message: `mantidas as ${pendentesAtuais} questões já extraídas (a nova extração trouxe apenas ${extractionResult.questoes.length})`,
          questions: [],
        });
      }

      // Limpar questões pendentes anteriores para este PDF (Redo/Retry)
      await ExtractedQuestion.deleteMany({
        pdfSourceId: id,
        status: "pending",
      });

      // 4. Salvar questões
      const totalQuestions: any[] = [];
      for (const q of extractionResult.questoes) {
        const sanitizedResposta = q.respostaCorreta?.toUpperCase().trim();

        const extractedQ = await ExtractedQuestion.create({
          pdfSourceId: pdfSource._id,
          vestibularCodigo: pdfSource.vestibularCodigo,
          pageNumber: q.pageNumber || 1,
          numeroQuestao: q.numeroQuestao,
          enunciado: q.enunciado,
          alternativas: q.alternativas,
          respostaCorreta: sanitizedResposta,
          tipoQuestao: q.tipoQuestao || "multipla_escolha",
          temGabarito: q.temGabarito || false,
          materia: q.materia,
          assunto: q.assunto,
          temImagem: q.temImagem,
          imagemBbox: q.imagemBbox,
          imagemDescricao: q.descricaoFigura,
          imagemRevisaoPendente: Boolean(q.temImagem && !q.imagemBbox),
          confidence: extractionResult.confidence,
          status: "pending",
        });

        totalQuestions.push(extractedQ);
      }

      // 4. Publicar as figuras: renderiza as páginas que têm figura e sobe para
      // o Cloudinary, vinculando a imagem (e a região) a cada questão.
      const comFigura = totalQuestions.filter((q) => q.temImagem && q.pageNumber);
      if (comFigura.length > 0) {
        console.log(
          `[Extração] ${comFigura.length} questão(ões) com figura — publicando páginas...`,
        );
        const paginas = await publicarPaginasDoPdf(
          pdfBuffer,
          comFigura.map((q) => q.pageNumber),
          `pdf-${id}`,
        );
        for (const q of comFigura) {
          const pagina = paginas.get(q.pageNumber);
          if (!pagina) continue;
          q.imagemUrl = pagina.url;
          q.imagemPublicId = pagina.publicId;
          q.imagemLargura = pagina.largura;
          q.imagemAltura = pagina.altura;
          await q.save();
        }
      }

      // Uma questão com figura só pode ser aprovada quando a página foi
      // publicada e o recorte passou pela validação básica. Se a IA não
      // conseguiu delimitar a figura ou o upload falhou, a página inteira
      // continua disponível para revisão, mas a aprovação fica bloqueada.
      for (const q of totalQuestions) {
        q.imagemRevisaoPendente = precisaRevisaoImagem({
          temImagem: q.temImagem,
          imagemUrl: q.imagemUrl,
          imagemBbox: q.imagemBbox,
        });
        await q.save();
      }

      // Atualizar PDF
      await PdfSource.findByIdAndUpdate(id, {
        status: "completed",
        questoesExtraidas: totalQuestions.length,
        processedAt: new Date(),
      });

      console.log(`[Extração] Concluído: ${totalQuestions.length} questões.`);

      res.json({
        message: `${totalQuestions.length} questões extraídas com sucesso`,
        questions: totalQuestions,
      });
    } catch (error: any) {
      console.error(`[Extração] ERRO FATAL:`, error);

      // Atualizar status de erro
      await PdfSource.findByIdAndUpdate(req.params.id, {
        status: "error",
        errorMessage: error.message,
      });

      res.status(500).json({ error: error.message });
    }
  }

  // Listar questões pendentes para revisão
  static async listPendingQuestions(req: Request, res: Response) {
    try {
      const { vestibularCodigo } = req.query;
      const filter: any = { status: "pending" };
      if (vestibularCodigo) filter.vestibularCodigo = vestibularCodigo;

      const questions = await ExtractedQuestion.find(filter).sort({
        createdAt: 1,
      });
      res.json(questions);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Aprovar questão
  static async approveQuestion(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const editedData = req.body;

      const extracted = await ExtractedQuestion.findById(id).populate(
        "pdfSourceId"
      );
      if (!extracted) {
        return res.status(404).json({ error: "Questão não encontrada" });
      }

      const usarPaginaInteira = editedData.usarPaginaInteira === true;
      if (!extracted.imagemUrl && extracted.temImagem) {
        return res.status(422).json({
          code: "IMAGE_UPLOAD_REQUIRED",
          error:
            "A questão tem figura, mas a página não foi publicada. Reprocesse o PDF antes de aprovar.",
        });
      }

      if (
        precisaRevisaoImagem({
          temImagem: extracted.temImagem,
          imagemUrl: extracted.imagemUrl,
          imagemBbox: extracted.imagemBbox,
        }) && !usarPaginaInteira
      ) {
        return res.status(422).json({
          code: "IMAGE_REVIEW_REQUIRED",
          error:
            "Revise o recorte ou marque a aprovação usando a página inteira.",
        });
      }

      // 1. Criar a questão real
      const pdfSource = extracted.pdfSourceId as any;

      // Tentar extrair ano do nome do arquivo (ex: "ENEM 2023.pdf")
      const yearMatch = pdfSource.fileName.match(/\d{4}/);
      const ano = yearMatch ? parseInt(yearMatch[0]) : new Date().getFullYear();

      const newQuestion = await Question.create({
        enunciado: editedData.enunciado || extracted.enunciado,
        alternativas: editedData.alternativas || extracted.alternativas,
        respostaCorreta:
          editedData.respostaCorreta || extracted.respostaCorreta,
        materia: editedData.materia || extracted.materia || "Desconhecida",
        assunto: editedData.assunto || extracted.assunto || "Geral",
        dificuldade: editedData.dificuldade || extracted.dificuldade || "medio",
        origem: {
          vestibular: pdfSource.vestibularCodigo,
          ano: ano,
          prova: pdfSource.fileName.replace(".pdf", ""),
        },
        tags: editedData.tags || [],
        temImagem: extracted.temImagem,
        imagemUrl: extracted.imagemUrl,
        imagemBbox: usarPaginaInteira ? undefined : extracted.imagemBbox,
        imagemLargura: extracted.imagemLargura,
        imagemAltura: extracted.imagemAltura,
        imagemDescricao: editedData.imagemDescricao || extracted.imagemDescricao,
      });

      // 1.1 Registrar Auditoria de Extração (IA vs Humano)
      const hasChanges =
        (editedData.enunciado && editedData.enunciado !== extracted.enunciado) ||
        (editedData.respostaCorreta && editedData.respostaCorreta !== extracted.respostaCorreta) ||
        (editedData.materia && editedData.materia !== extracted.materia) ||
        (editedData.assunto && editedData.assunto !== extracted.assunto) ||
        (JSON.stringify(editedData.alternativas) !== JSON.stringify(extracted.alternativas));

      if (hasChanges) {
        console.log(`[Auditoria] Registrando correção manual para questão ${extracted.numeroQuestao}`);
        await AuditLog.create({
          entityType: "question",
          entityId: newQuestion._id,
          action: "manual_correction",
          performedBy: (req as any).userId,
          details: {
            previousValue: {
              enunciado: extracted.enunciado,
              alternativas: extracted.alternativas,
              respostaCorreta: extracted.respostaCorreta,
              materia: extracted.materia,
              assunto: extracted.assunto,
            },
            newValue: {
              enunciado: newQuestion.enunciado,
              alternativas: newQuestion.alternativas,
              respostaCorreta: newQuestion.respostaCorreta,
              materia: newQuestion.materia,
              assunto: newQuestion.assunto,
            },
          },
        });
      } else {
        console.log(`[Auditoria] Questão ${extracted.numeroQuestao} aprovada sem correções.`);
      }

      // 2. Atualizar status da extração
      extracted.status = "approved";
      extracted.questionId = newQuestion._id as any;
      extracted.reviewedAt = new Date();
      extracted.reviewedBy = (req as any).userId;
      await extracted.save();

      res.json({ message: "Questão aprovada e criada", question: newQuestion });
    } catch (error: any) {
      console.error("Erro ao aprovar questão:", error);
      res.status(500).json({ error: error.message });
    }
  }

  // Rejeitar questão
  static async rejectQuestion(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { notes } = req.body;

      const extracted = await ExtractedQuestion.findById(id);
      if (!extracted) {
        return res.status(404).json({ error: "Questão não encontrada" });
      }

      extracted.status = "rejected";
      extracted.reviewNotes = notes;
      extracted.reviewedAt = new Date();
      extracted.reviewedBy = (req as any).userId;
      await extracted.save();

      res.json({ message: "Questão rejeitada" });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Obter estatísticas
  static async getStats(_req: Request, res: Response) {
    try {
      const totalPdfs = await PdfSource.countDocuments();
      const pending = await PdfSource.countDocuments({ status: "pending" });
      const processing = await PdfSource.countDocuments({
        status: "processing",
      });
      const completed = await PdfSource.countDocuments({ status: "completed" });
      const error = await PdfSource.countDocuments({ status: "error" });

      const totalExtracted = await ExtractedQuestion.countDocuments();
      const pendingReview = await ExtractedQuestion.countDocuments({
        status: "pending",
      });
      const approved = await ExtractedQuestion.countDocuments({
        status: "approved",
      });

      res.json({
        pdfs: { total: totalPdfs, pending, processing, completed, error },
        questions: { total: totalExtracted, pendingReview, approved },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }

  // Auditar uma questão extraída
  static async auditExtractedQuestion(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const extracted = await ExtractedQuestion.findById(id);

      if (!extracted) {
        return res.status(404).json({ error: "Questão não encontrada" });
      }

      const auditResult = await GeminiAuditService.auditQuestion(extracted);

      // Se a IA corrigiu o gabarito e estava vazio, atualiza
      if (auditResult.status === "corrected" || (!extracted.respostaCorreta && auditResult.gabaritoCorreto)) {
        extracted.respostaCorreta = auditResult.gabaritoCorreto;
        extracted.reviewNotes = (extracted.reviewNotes || "") + `\n[IA Audit] ${auditResult.feedback}`;
        await extracted.save();
      }

      res.json({
        message: "Auditoria concluída",
        auditResult
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
