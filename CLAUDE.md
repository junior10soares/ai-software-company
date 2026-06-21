# CLAUDE.md

Instruções para trabalhar neste projeto com Claude Code. Veja `README.md` para a visão de produto, arquitetura e roadmap completo por fases.

## Estágio atual

**Fase 3 concluída e deployada**: orquestrador sequencial (`src/lib/orchestrator.ts`) encadeia os 6 agentes (Product Manager → Architect → Database → UX/UI → Business → QA) via `/api/orchestrate`. Cada agente recebe o pedido original + o que os anteriores já produziram (`buildPrompt`), e a resposta de todos é exibida em sequência na UI. Testado de ponta a ponta (curl + Playwright, local e produção): pipeline completo leva ~13-14s (6 chamadas sequenciais à Groq). A rota antiga `/api/agents/product-manager` (Fase 2, agente isolado) foi removida — substituída pelo orquestrador.

Repositório: https://github.com/junior10soares/ai-software-company (independente do monorepo `~/Projetos`, tem seu próprio `.git`). Produção: https://ai-software-company-peach.vercel.app (env var `GROQ_API_KEY` já configurada na Vercel). Próximo passo: Fase 4 (status em tempo real por agente via SSE — hoje todos os 6 cards mudam de status juntos, porque o resultado só chega no fim do pipeline).

Nota sobre o provedor de LLM: o plano original previa Google Gemini, mas a chave testada retornou quota 0 mesmo no free tier (provável restrição de conta Workspace). Trocamos para **Groq** (`groq-sdk`, API compatível com formato OpenAI), que funcionou de primeira. Todo o código é desacoplado do provedor via `src/lib/llm.ts` (`generateAgentReply`), então trocar de novo no futuro é uma mudança isolada nesse arquivo.

Ver também `AGENTS.md` na raiz — gerado pelo `create-next-app`, contém aviso sobre breaking changes desta versão do Next.js (16.x) em relação ao conhecimento de treinamento.

## Regra de processo (não negociável)

- **Nunca pule fases** do roadmap descrito no `README.md`. Cada fase só avança depois de testada localmente.
- Ao final de cada fase, rodar nesta ordem antes de qualquer deploy: `npm run lint`, `npx tsc --noEmit`, `npm run build`, e validação manual via `npm run dev` ou `npm run start`.
- O projeto tem seu próprio repositório Git (`origin` = GitHub), independente do monorepo `~/Projetos`. Sempre confirmar com o usuário antes de `git push` ou de promover um deploy pra produção (`vercel --prod`) — ele já indicou que quer testar localmente primeiro, sempre.
- Deploys de **preview** na Vercel exigem login (Deployment Protection) — não dá pra validar via `curl` externo. Validar pelo build log/`vercel inspect`, e só promover pra produção depois.
- Manter o checklist de fases do `README.md` atualizado (marcar `[x]`) conforme cada fase é concluída.
- **Nunca usar `pkill -f "next dev"` ou similar sem filtrar pelo PID exato** — esse comando já matou por engano o dev server de outro projeto do usuário (CopaMundo) rodando em paralelo. Sempre `pgrep -af "next dev"` primeiro e matar só o PID certo.

## Stack e convenções

- **Next.js (App Router) + TypeScript estrito.** Sem `pages/`, sem `any` implícito.
- **Tailwind CSS** para estilo. Evitar CSS-in-JS ou bibliotecas de UI pesadas além do necessário para animações (ex.: Framer Motion, quando chegar a Fase 6).
- **Sem framework de orquestração de agentes** (LangGraph, CrewAI, etc.) — o orquestrador é código próprio. Local sugerido: `lib/orchestrator/` (a confirmar na Fase 1, quando a estrutura de pastas for criada).
- **LLM**: Groq API (free tier), via `GROQ_API_KEY`, modelo `llama-3.3-70b-versatile`. Acesso centralizado em `src/lib/llm.ts` (`generateAgentReply`) — não chamar o SDK do provedor diretamente de outros arquivos.
- **Tempo real**: Server-Sent Events (SSE), não WebSockets — compatível com funções serverless/Edge da Vercel sem infraestrutura extra.

## Atenção ao free tier da Groq

O projeto depende do free tier da Groq para rodar sem custo. **Cada chamada a `/api/orchestrate` faz 6 chamadas sequenciais à API** (uma por agente, ~13s no total) — evitar disparar testes em loop. A partir da Fase 8, o tratamento de rate limit (retry/backoff, fallback) deve ser implementado.

## Convenção esperada para agentes e subagentes

- Agentes principais (ordem fixa do pipeline, em `PIPELINE_ORDER` em `src/lib/orchestrator.ts`): Product Manager, Architect, Database, UX/UI, Business, QA
- Subagentes do Architect (ainda não implementados, chegam na Fase 5): Backend Specialist, Frontend Specialist, DevOps Specialist
- Personas/system prompts de todos os agentes vivem centralizadas em `src/lib/agents/personas.ts` (`AGENT_PERSONAS`, um registro por `AgentId`) — não criar um arquivo por agente, manter consolidado ali.
- O orquestrador passa pra cada agente o pedido original + o que os agentes anteriores já produziram (ver `buildPrompt` em `src/lib/orchestrator.ts`). Ao ajustar uma persona, ter em mente que ela vai receber esse contexto acumulado, não só o pedido isolado do cliente.
- A partir da Fase 4, eventos de status (`agent_start`, `agent_thinking`, `agent_done`) por agente serão emitidos via SSE para alimentar a UI em tempo real — hoje (Fase 3) o status de todos os 6 cards muda junto, porque o resultado só chega no fim do pipeline inteiro.

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `GROQ_API_KEY` | Chave da API da Groq, usada por todos os agentes |

Documentar qualquer nova variável de ambiente tanto aqui quanto no `README.md`.

## Comandos

- `npm run dev` — servidor de desenvolvimento (Turbopack)
- `npm run build` — build de produção
- `npm run start` — serve o build de produção localmente (use para validar antes de deploy)
- `npm run lint` — ESLint
- `npx tsc --noEmit` — checagem de tipos

## Estrutura atual

- `src/app/page.tsx` — página inicial (server component), renderiza o `Workspace`
- `src/components/Workspace.tsx` — client component com o formulário, estado de status (idle/working/done) e a lista de resultados de todos os agentes (Markdown via `react-markdown`)
- `src/components/AgentDesk.tsx` — card visual de um agente (e seus subagentes, se houver)
- `src/lib/agents.ts` — definição estática dos agentes/subagentes (`AgentDefinition`, `AgentStatus`, `AgentId`)
- `src/lib/agents/personas.ts` — personas/system prompts de todos os agentes (`AGENT_PERSONAS`)
- `src/lib/llm.ts` — cliente do provedor de LLM (Groq), função única `generateAgentReply(systemInstruction, userMessage)`
- `src/lib/orchestrator.ts` — pipeline sequencial (`runOrchestration`), ordem fixa em `PIPELINE_ORDER`, monta o contexto acumulado (`buildPrompt`)
- `src/app/api/orchestrate/route.ts` — rota de API que executa o orquestrador e devolve os resultados de todos os agentes
