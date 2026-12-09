import { Request, Response } from "express";
import { dbReady } from "../config/database";
import { PdfSource } from "../models/PdfSource";
import { ExtractedQuestion } from "../models/ExtractedQuestion";
import { Pagamento } from "../models/Pagamento";

export class MonitoringController {
  static async resumo(_req: Request, res: Response) {
    try {
      const [pdfs, questoes, pagamentos] = await Promise.all([
        Promise.all(
          ["pending", "processing", "completed", "error"].map(async (status) => [
            status,
            await PdfSource.countDocuments({ status }),
          ] as const),
        ),
        Promise.all(
          ["pending", "approved", "rejected"].map(async (status) => [
            status,
            await ExtractedQuestion.countDocuments({ status }),
          ] as const),
        ),
        Promise.all([
          Pagamento.countDocuments({ status: "pendente" }),
          Pagamento.countDocuments({ status: "pendente", statusDetalhe: /high_risk/i }),
          Pagamento.countDocuments({
            status: "pago",
            $or: [{ confirmadoEm: { $exists: false } }, { confirmadoEm: null }],
          }),
        ]),
      ]);

      const imagensSemUrl = await ExtractedQuestion.countDocuments({
        temImagem: true,
        $or: [{ imagemUrl: { $exists: false } }, { imagemUrl: "" }],
      });

      res.json({
        geradoEm: new Date().toISOString(),
        processo: {
          status: "ok",
          uptimeSegundos: Math.round(process.uptime()),
          node: process.version,
          release: process.env.FLY_MACHINE_ID || process.env.RELEASE_VERSION || "desconhecida",
        },
        banco: { status: dbReady() ? "conectado" : "desconectado" },
        extracao: Object.fromEntries(pdfs),
        questoes: { ...Object.fromEntries(questoes), imagensSemUrl },
        pagamentos: {
          pendentes: pagamentos[0],
          highRiskPendentes: pagamentos[1],
          pagosSemConfirmacao: pagamentos[2],
        },
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  }
}
