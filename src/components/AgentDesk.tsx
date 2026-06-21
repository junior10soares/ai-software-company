import type { AgentDefinition, AgentStatus } from "@/lib/agents";

const STATUS_LABEL: Record<AgentStatus, string> = {
  idle: "Aguardando",
  working: "Trabalhando",
  done: "Concluído",
};

const STATUS_DOT: Record<AgentStatus, string> = {
  idle: "bg-zinc-400",
  working: "bg-amber-500",
  done: "bg-emerald-500",
};

export function AgentDesk({
  agent,
  status = "idle",
}: {
  agent: AgentDefinition;
  status?: AgentStatus;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl" aria-hidden>
            {agent.emoji}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">{agent.name}</h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">{agent.role}</p>
          </div>
        </div>
        <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
          <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`} aria-hidden />
          {STATUS_LABEL[status]}
        </span>
      </div>

      {agent.subAgents && (
        <div className="mt-1 flex flex-col gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
            Subagentes
          </p>
          <div className="flex flex-col gap-2">
            {agent.subAgents.map((sub) => (
              <div
                key={sub.id}
                className="flex items-center gap-2 rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60"
              >
                <span className="text-base" aria-hidden>
                  {sub.emoji}
                </span>
                <div>
                  <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200">{sub.name}</p>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{sub.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
