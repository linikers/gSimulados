import { Box, Container, Divider, Link, Paper, Typography } from "@mui/material";
import { LEGAL_DOCUMENT_VERSION } from "@gsimulados/shared";

export function Privacidade() {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 8 } }}>
      <Paper sx={{ p: { xs: 3, md: 6 } }}>
        <Typography variant="h3" gutterBottom>
          Política de Privacidade
        </Typography>
        <Typography color="text.secondary" gutterBottom>
          G-Simulados · versão {LEGAL_DOCUMENT_VERSION}
        </Typography>
        <Typography sx={{ mb: 3 }}>
          Esta política explica como a plataforma G-Simulados trata dados de
          alunos, responsáveis, professores e escolas. Ela deve ser revisada
          pelo responsável jurídico antes do lançamento comercial.
        </Typography>

        <Section title="1. Quem trata os dados">
          <Typography>
            O G-Simulados é o controlador dos dados usados para oferecer a
            plataforma, atender usuários e administrar assinaturas. O canal de
            contato para privacidade é{" "}
            <Link href="mailto:contato@gsimulados.com.br">
              contato@gsimulados.com.br
            </Link>
            . A identificação empresarial, CNPJ e endereço serão atualizados
            quando a empresa for formalizada.
          </Typography>
        </Section>

        <Section title="2. Dados coletados">
          <Typography component="div">
            Coletamos somente o necessário para cada finalidade:
            <Box component="ul" sx={{ pl: 3 }}>
              <li>nome, e-mail, perfil e escola/turma;</li>
              <li>respostas, resultados e histórico de simulados;</li>
              <li>dados de cobrança informados ao meio de pagamento;</li>
              <li>logs técnicos, dispositivo e eventos de segurança;</li>
              <li>preferências e registros de aceite dos documentos legais.</li>
            </Box>
          </Typography>
        </Section>

        <Section title="3. Finalidades e bases">
          <Typography component="div">
            Usamos os dados para criar a conta, entregar simulados, gerar
            relatórios, processar pagamentos, prevenir fraude, manter a
            segurança e cumprir obrigações legais. A base jurídica pode ser a
            execução do contrato, o cumprimento de obrigação legal, o legítimo
            interesse de segurança ou o consentimento, conforme a finalidade.
          </Typography>
        </Section>

        <Section title="4. Alunos menores de idade">
          <Typography>
            A escola ou o responsável deve orientar e acompanhar o cadastro de
            menores. O G-Simulados deve coletar somente dados necessários à
            finalidade educacional e não usa dados de crianças para publicidade
            comportamental. O fluxo específico de confirmação do responsável
            será concluído antes de uma operação comercial com menores.
          </Typography>
        </Section>

        <Section title="5. Compartilhamento">
          <Typography>
            Podemos compartilhar o mínimo necessário com provedores de
            hospedagem, banco de dados, armazenamento, inteligência artificial,
            monitoramento e pagamento. Esses fornecedores atuam conforme suas
            próprias políticas e contratos; não vendemos dados pessoais.
          </Typography>
        </Section>

        <Section title="6. Retenção e segurança">
          <Typography>
            Mantemos os dados enquanto a conta ou obrigação legal exigir. Após
            o encerramento, os dados são excluídos ou anonimizados quando não
            houver obrigação de retenção. Aplicamos controle de acesso,
            autenticação, logs, limitação de requisições e proteção de segredos;
            nenhum sistema conectado à internet oferece risco zero.
          </Typography>
        </Section>

        <Section title="7. Direitos do titular">
          <Typography>
            O titular ou responsável pode solicitar confirmação de tratamento,
            acesso, correção, anonimização, eliminação quando cabível,
            portabilidade, informação sobre compartilhamentos e revogação do
            consentimento. O pedido deve ser enviado para{" "}
            <Link href="mailto:contato@gsimulados.com.br">
              contato@gsimulados.com.br
            </Link>
            , com informação suficiente para localizar a conta.
          </Typography>
        </Section>

        <Section title="8. Cookies e alterações">
          <Typography>
            A plataforma pode usar armazenamento técnico para manter sessão e
            preferências. Alterações relevantes desta política serão publicadas
            nesta página com nova versão e poderão exigir novo aceite.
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
