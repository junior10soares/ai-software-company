export type AgentId =
  | "product-manager"
  | "architect"
  | "database"
  | "ux-ui"
  | "business"
  | "qa";

export type SubAgentId = "backend-specialist" | "frontend-specialist" | "devops-specialist";

export type AgentStatus = "idle" | "working" | "done";

export interface SubAgentDefinition {
  id: SubAgentId;
  name: string;
  emoji: string;
  role: string;
}

export interface AgentDefinition {
  id: AgentId;
  name: string;
  emoji: string;
  role: string;
  subAgents?: SubAgentDefinition[];
}

export const AGENTS: AgentDefinition[] = [
  {
    id: "product-manager",
    name: "Product Manager",
    emoji: "👨‍💼",
    role: "Levanta requisitos e faz perguntas de negócio",
  },
  {
    id: "architect",
    name: "Architect",
    emoji: "🏗️",
    role: "Define arquitetura e escolhe tecnologias",
    subAgents: [
      { id: "backend-specialist", name: "Backend Specialist", emoji: "🧩", role: "APIs, microsserviços, escalabilidade" },
      { id: "frontend-specialist", name: "Frontend Specialist", emoji: "🖥️", role: "Next.js, UX, performance" },
      { id: "devops-specialist", name: "DevOps Specialist", emoji: "⚙️", role: "Docker, Kubernetes, CI/CD" },
    ],
  },
  {
    id: "database",
    name: "Database",
    emoji: "📊",
    role: "Modela entidades e o banco de dados",
  },
  {
    id: "ux-ui",
    name: "UX/UI",
    emoji: "🎨",
    role: "Cria wireframes e sugere a experiência",
  },
  {
    id: "business",
    name: "Business",
    emoji: "💰",
    role: "Calcula custos e estima infraestrutura",
  },
  {
    id: "qa",
    name: "QA",
    emoji: "🧪",
    role: "Identifica riscos e cria cenários de teste",
  },
];
