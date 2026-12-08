import api from "./api";

export interface IMonitoramentoResumo {
  geradoEm: string;
  processo: {
    status: string;
    uptimeSegundos: number;
    node: string;
    release: string;
  };
  banco: { status: "conectado" | "desconectado" };
  extracao: Record<string, number>;
  questoes: {
    pending: number;
    approved: number;
    rejected: number;
    imagensSemUrl: number;
  };
  pagamentos: {
    pendentes: number;
    highRiskPendentes: number;
    pagosSemConfirmacao: number;
  };
}

export const MonitoringService = {
  resumo: async () => {
    const response = await api.get<IMonitoramentoResumo>("/admin/monitoring/resumo");
    return response.data;
  },
};
