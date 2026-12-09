import type { UserRole } from "@gsimulados/shared";
import SchoolIcon from "@mui/icons-material/School";
import PersonIcon from "@mui/icons-material/Person";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SettingsIcon from "@mui/icons-material/Settings";
import BarChartIcon from "@mui/icons-material/BarChart";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";
import QuizIcon from "@mui/icons-material/Quiz";
import AssignmentIcon from "@mui/icons-material/Assignment";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";

export interface NavItem {
  title: string;
  path: string;
  icon: React.ElementType;
}

type NavigationConfig = {
  [key in UserRole]: NavItem[];
};

export const navigationConfig: NavigationConfig = {
  admin: [
    { title: "Dashboard", path: "/dashboard", icon: DashboardIcon },
    { title: "Escolas", path: "/admin/escolas", icon: SchoolIcon },
    { title: "Alunos", path: "/admin/alunos", icon: PersonIcon },
    {
      title: "Cadastrar Escola",
      path: "/admin/escolas/cadastro",
      icon: SchoolIcon,
    },
    {
      title: "Cadastrar Aluno",
      path: "/admin/alunos/cadastro",
      icon: PersonIcon,
    },
    {
      title: "Cadastrar Questão",
      path: "/admin/questoes/cadastro",
      icon: QuizIcon,
    },
    { title: "Vestibulares", path: "/admin/vestibulares", icon: SchoolIcon },
    {
      title: "Configurar Drive",
      path: "/admin/banco-questoes/drive",
      icon: SettingsIcon,
    },
    {
      title: "Extrair PDFs",
      path: "/admin/banco-questoes/pdfs",
      icon: QuizIcon,
    },
    {
      title: "Revisar Questões",
      path: "/admin/banco-questoes/revisar",
      icon: AssignmentIcon,
    },
    {
      title: "Questões Aprovadas",
      path: "/admin/banco-questoes/questoes",
      icon: QuizIcon,
    },
    { title: "Pagamentos", path: "/admin/pagamentos", icon: AssignmentIcon },
    {
      title: "Configurar PIX",
      path: "/admin/pagamentos/pix",
      icon: SettingsIcon,
    },
    {
      title: "Gateways",
      path: "/admin/configuracoes/pagamentos",
      icon: SettingsIcon,
    },
    { title: "FAQ", path: "/admin/faq", icon: HelpOutlineIcon },
    { title: "Configurações", path: "/admin/config", icon: SettingsIcon },
    { title: "Analytics", path: "/admin/analytics", icon: BarChartIcon },
    {
      title: "Monitoramento",
      path: "/admin/monitoramento",
      icon: MonitorHeartIcon,
    },
  ],
  escola: [
    { title: "Dashboard", path: "/dashboard", icon: DashboardIcon },
    { title: "Alunos", path: "/escola/alunos", icon: PersonIcon },
    { title: "Assinatura", path: "/escola/assinatura", icon: AssignmentIcon },
  ],
  aluno: [
    { title: "Dashboard", path: "/dashboard", icon: DashboardIcon },
    { title: "Meus Simulados", path: "/aluno/simulados", icon: QuizIcon },
    { title: "Meu Desempenho", path: "/aluno/desempenho", icon: BarChartIcon },
    { title: "Assinatura", path: "/aluno/assinatura", icon: AssignmentIcon },
  ],
};
