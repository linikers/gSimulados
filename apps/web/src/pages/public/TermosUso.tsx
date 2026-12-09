import { Box, Container, Divider, Link, Paper, Typography } from "@mui/material";
import { LEGAL_DOCUMENT_VERSION } from "@gsimulados/shared";

export function TermosUso() {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
      <Paper sx={{ p: { xs: 3, md: 6 } }}>
        <Typography variant="h3" gutterBottom>
          Termos de Uso
        </Typography>
        <Typography color="text.secondary" gutterBottom>
          G-Simulados · versão {LEGAL_DOCUMENT_VERSION}
        </Typography>
        <Typography sx={{ mb: 3 }}>
          Estes termos regulam o uso da plataforma G-Simulados por alunos,
          escolas, professores e administradores. A versão deve ser revisada
          juridicamente antes do lançamento comercial.
        </Typography>

        <Section title="1. Serviço">
          <Typography>
            O G-Simulados oferece banco de questões, geração de simulados,
            correção e relatórios de desempenho. Algumas funções dependem do
            plano contratado, da disponibilidade de integrações e da existência
            de conteúdo aprovado para o vestibular selecionado.
          </Typography>
        </Section>

        <Section title="2. Conta e responsabilidade">
          <Typography>
            O usuário deve fornecer dados verdadeiros, manter suas credenciais
            em sigilo e comunicar uso indevido. A escola é responsável por
            cadastrar somente alunos autorizados e por orientar seus usuários
            sobre o uso adequado da plataforma.
          </Typography>
        </Section>

        <Section title="3. Conteúdo educacional">
          <Typography>
            A extração por inteligência artificial é assistida por revisão
            humana e pode conter erros. O resultado não substitui professor,
            material oficial ou orientação pedagógica. Questões, provas,
            imagens e gabaritos só devem ser disponibilizados quando houver
            fonte e direito de uso compatíveis.
          </Typography>
        </Section>

        <Section title="4. Assinaturas e pagamentos">
          <Typography>
            O acesso pago depende da confirmação do meio de pagamento e de uma
            assinatura vigente. Pagamento pendente, recusado ou cancelado não
            libera acesso. Planos, limites, renovação e cancelamento devem ser
            apresentados no checkout e no contrato da escola.
          </Typography>
        </Section>

        <Section title="5. Uso proibido">
          <Typography component="div">
            É proibido:
            <Box component="ul" sx={{ pl: 3 }}>
              <li>compartilhar credenciais ou tentar contornar limites;</li>
              <li>copiar, revender ou redistribuir o banco sem autorização;</li>
              <li>enviar código malicioso, dados de terceiros ou conteúdo ilegal;</li>
              <li>usar a plataforma para finalidade diferente da contratada.</li>
            </Box>
          </Typography>
        </Section>

        <Section title="6. Disponibilidade e suporte">
          <Typography>
            Buscamos manter o serviço disponível, mas manutenções, falhas de
            provedores e eventos externos podem interromper o acesso. O suporte
            é prestado pelo canal{" "}
            <Link href="mailto:contato@gsimulados.com.br">
              contato@gsimulados.com.br
            </Link>
            .
          </Typography>
        </Section>

        <Section title="7. Privacidade e alterações">
          <Typography>
            O tratamento de dados segue a{" "}
            <Link href="/privacidade">Política de Privacidade</Link>. Estes
            termos podem ser atualizados por nova versão publicada na
            plataforma; alterações relevantes podem exigir novo aceite.
          </Typography>
        </Section>
      </Paper>
    </Container>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box component="section" sx={{ mb: 4 }}>
      <Divider sx={{ mb: 2 }} />
      <Typography variant="h5" gutterBottom>
        {title}
      </Typography>
      {children}
    </Box>
  );
}
