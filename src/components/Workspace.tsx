"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { AgentDesk } from "@/components/AgentDesk";
import { AGENTS, type AgentStatus } from "@/lib/agents";
import type { AgentResult } from "@/lib/orchestrator";

type RequestState = "idle" | "working" | "done" | "error";

export function Workspace() {
  const [message, setMessage] = useState("");
  const [state, setState] = useState<RequestState>("idle");
  const [results, setResults] = useState<AgentResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  function statusForAgent(): AgentStatus {
    if (state === "working") return "working";
    if (state === "done") return "done";
    return "idle";
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim() || state === "working") return;

    setState("working");
    setError(null);
    setResults([]);

    try {
      const response = await fetch("/api/orchestrate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error ?? "Erro ao consultar a equipe.");
      }

      setResults(data.results as AgentResult[]);
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado.");
      setState("error");
    }
  }

  return (
    <div className="flex flex-col gap-10">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex w-full max-w-2xl flex-col gap-3 sm:flex-row"
      >
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Ex.: Quero criar um sistema para gestão de clínicas"
          className="flex-1 rounded-full border border-zinc-200 bg-white px-5 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50"
        />
        <button
          type="submit"
          disabled={state === "working" || !message.trim()}
          className="rounded-full bg-zinc-900 px-6 py-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-50 dark:text-zinc-900"
        >
          {state === "working" ? "Equipe trabalhando…" : "Enviar para a equipe"}
        </button>
      </form>

      <p className="-mt-6 text-center text-xs text-zinc-400">
        Fase 3 — os 6 agentes são executados em sequência, cada um usando o que os anteriores já
        produziram. O progresso em tempo real por agente (em vez de só &ldquo;trabalhando&rdquo;/&ldquo;concluído&rdquo;)
        chega na Fase 4.
      </p>

      {error && (
        <p className="mx-auto max-w-2xl rounded-xl bg-red-50 px-4 py-3 text-center text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </p>
      )}

      {results.length > 0 && (
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
          {results.map((result) => (
            <div
              key={result.agentId}
              className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-400">
                {result.emoji} {result.name}
              </p>
              <div className="prose prose-sm max-w-none text-zinc-800 dark:prose-invert dark:text-zinc-200">
                <ReactMarkdown>{result.reply}</ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      )}

      <section
        aria-label="Equipe de agentes"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {AGENTS.map((agent) => (
          <AgentDesk key={agent.id} agent={agent} status={statusForAgent()} />
        ))}
      </section>
    </div>
  );
}
