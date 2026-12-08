import { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { MonitoringService, type IMonitoramentoResumo } from "../../services/monitoring.service";

const segundos = (valor: number) => {
  const horas = Math.floor(valor / 3600);
  const minutos = Math.floor((valor % 3600) / 60);
  return `${horas}h ${minutos}min`;
};

export function AdminMonitoring() {
  const [dados, setDados] = useState<IMonitoramentoResumo | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setLoading(true);
    setErro(null);
    try {
      setDados(await MonitoringService.resumo());
    } catch {
      setErro("Não foi possível carregar o monitoramento agora.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  if (loading && !dados) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 12 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" gap={2} sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Monitoramento
          </Typography>
          <Typography color="text.secondary">
            Saúde da aplicação e filas operacionais, sem consultar logs manualmente.
          </Typography>
        </Box>
        <Button startIcon={<RefreshIcon />} variant="outlined" onClick={carregar} disabled={loading}>
          Atualizar
        </Button>
      </Stack>

      {erro && <Alert severity="error" sx={{ mb: 2 }}>{erro}</Alert>}
      {dados && (
        <>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <MonitorCard title="Processo" value={dados.processo.status === "ok" ? "Operando" : dados.processo.status} tone="success">
                <Typography variant="body2" color="text.secondary">
                  Uptime: {segundos(dados.processo.uptimeSegundos)} · Node {dados.processo.node}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Release: {dados.processo.release}
                </Typography>
              </MonitorCard>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <MonitorCard title="Banco de dados" value={dados.banco.status} tone={dados.banco.status === "conectado" ? "success" : "error"} />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <MonitorCard title="Última leitura" value={new Date(dados.geradoEm).toLocaleString("pt-BR")} tone="info" />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Paper className="glass-container" elevation={0} sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Extração</Typography>
                <Metric label="PDFs pendentes" value={dados.extracao.pending} warning={dados.extracao.pending > 0} />
                <Metric label="PDFs processando" value={dados.extracao.processing} warning={dados.extracao.processing > 0} />
                <Metric label="PDFs com erro" value={dados.extracao.error} error={dados.extracao.error > 0} />
                <Metric label="Questões aguardando revisão" value={dados.questoes.pending} warning={dados.questoes.pending > 0} />
                <Metric label="Imagens sem URL" value={dados.questoes.imagensSemUrl} error={dados.questoes.imagensSemUrl > 0} />
              </Paper>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Paper className="glass-container" elevation={0} sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Pagamentos</Typography>
                <Metric label="Pendentes" value={dados.pagamentos.pendentes} warning={dados.pagamentos.pendentes > 0} />
                <Metric label="High risk pendentes" value={dados.pagamentos.highRiskPendentes} error={dados.pagamentos.highRiskPendentes > 0} />
                <Metric label="Pagos sem confirmação" value={dados.pagamentos.pagosSemConfirmacao} error={dados.pagamentos.pagosSemConfirmacao > 0} />
                <Alert severity="info" sx={{ mt: 2 }}>
                  Pagamento pago não substitui assinatura ativa. O acesso deve ser conferido na coleção de assinaturas.
                </Alert>
              </Paper>
            </Grid>
          </Grid>
        </>
      )}
    </Container>
  );
}

function MonitorCard({ title, value, tone, children }: { title: string; value: string; tone: "success" | "error" | "info"; children?: React.ReactNode }) {
  return (
    <Paper className="glass-container" elevation={0} sx={{ p: 3, height: "100%" }}>
      <Typography variant="caption" color="text.secondary" sx={{ textTransform: "uppercase" }}>{title}</Typography>
      <Chip label={value} color={tone} sx={{ display: "flex", width: "fit-content", mt: 1, mb: 1 }} />
      {children}
    </Paper>
  );
}

function Metric({ label, value, warning, error }: { label: string; value: number; warning?: boolean; error?: boolean }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 1, borderBottom: "1px solid", borderColor: "divider" }}>
      <Typography variant="body2">{label}</Typography>
      <Chip size="small" label={value} color={error ? "error" : warning ? "warning" : "default"} />
    </Stack>
  );
}
