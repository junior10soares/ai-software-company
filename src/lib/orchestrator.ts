import { generateAgentReply } from "@/lib/llm";
import { AGENTS, type AgentId } from "@/lib/agents";
import { AGENT_PERSONAS } from "@/lib/agents/personas";

export interface AgentResult {
  agentId: AgentId;
  name: string;
  emoji: string;
  reply: string;
}

const PIPELINE_ORDER: AgentId[] = [
  "product-manager",
  "architect",
  "database",
  "ux-ui",
  "business",
  "qa",
];

function buildPrompt(originalRequest: string, priorResults: AgentResult[]): string {
  if (priorResults.length === 0) {
    return `Pedido do cliente: ${originalRequest}`;
  }

  const context = priorResults.map((result) => `[${result.name}]\n${result.reply}`).join("\n\n");

  return `Pedido original do cliente: ${originalRequest}

--- O que a equipe já produziu até agora ---
${context}

--- Sua tarefa ---
Com base no pedido original e no que a equipe já definiu acima, produza a sua parte.`;
}

export async function runOrchestration(originalRequest: string): Promise<AgentResult[]> {
  const results: AgentResult[] = [];

  for (const agentId of PIPELINE_ORDER) {
    const agent = AGENTS.find((candidate) => candidate.id === agentId);
    if (!agent) continue;

    const prompt = buildPrompt(originalRequest, results);
    const reply = await generateAgentReply(AGENT_PERSONAS[agentId], prompt);

    results.push({ agentId, name: agent.name, emoji: agent.emoji, reply });
  }

  return results;
}
