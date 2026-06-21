# AI Software Company

🔗 **Demo em produção**: https://ai-software-company-peach.vercel.app
📦 **Repositório**: https://github.com/junior10soares/ai-software-company

Uma empresa de software inteira, operada por IA — em vez de conversar com um chatbot, o usuário descreve o sistema que quer ("Quero criar um sistema para gestão de clínicas") e vê uma equipe virtual de agentes especialistas trabalhar, em tempo real, até entregar requisitos, arquitetura, modelo de dados, UX, custos e riscos do projeto.

![Demo: Product Manager Agent respondendo a um pedido de sistema de gestão de clínicas](docs/demo.gif)

*GIF da Fase 3: os 6 agentes (Product Manager → Architect → Database → UX/UI → Business → QA) são executados em sequência, cada um usando o que os anteriores já produziram. O progresso em tempo real por agente (em vez de todos mudarem de status juntos) chega na Fase 4.*

## O diferencial

A maioria dos produtos com LLM faz:

```
Usuário → Chatbot → Resposta
```

Este projeto faz:

```
Usuário → Orquestrador → Equipe de agentes → Subagentes → Consolidação → Resultado
```

Os agentes aparecem em "mesas" de um escritório virtual, "acordam" quando uma tarefa chega, conversam entre si, criam subagentes quando precisam de especialização adicional, e entregam um resultado consolidado — tudo visível e animado na UI, não escondido atrás de uma única resposta de chat.

## Arquitetura

```
Usuário
  └─> Orquestrador (custom)
        ├─> Product Manager Agent   (levanta requisitos, perguntas de negócio)
        ├─> Architect Agent         (define arquitetura e tecnologias)
        │     ├─> Backend Specialist   (APIs, microsserviços, escalabilidade)
        │     ├─> Frontend Specialist  (Next.js, UX, performance)
        │     └─> DevOps Specialist    (Docker, Kubernetes, CI/CD)
        ├─> Database Agent          (modelagem de entidades e banco de dados)
        ├─> UX/UI Agent             (wireframes, sugestões de experiência)
        ├─> Business Agent          (custos, estimativa de infraestrutura)
        └─> QA Agent                (riscos, cenários de teste)
              └─> Consolidação final → Resultado entregue ao usuário
```

O **orquestrador** decide a ordem de execução, repassa o contexto acumulado entre agentes, dispara subagentes do Architect em paralelo (fan-out) e consolida as respostas (fan-in) antes da entrega final.

## Agentes

| Agente | Responsabilidade |
|---|---|
| 👨‍💼 Product Manager | Levanta requisitos e faz perguntas de negócio sobre o sistema pedido |
| 🏗️ Architect | Define arquitetura geral e escolhas de tecnologia; pode acionar subagentes especialistas |
| 📊 Database | Modela entidades e o banco de dados do sistema |
| 🎨 UX/UI | Cria wireframes e sugere a experiência do usuário |
| 💰 Business | Calcula custos e estima infraestrutura |
| 🧪 QA | Identifica riscos e cria cenários de teste |

### Subagentes do Architect

| Subagente | Responsabilidade |
|---|---|
| Backend Specialist | APIs, microsserviços, escalabilidade |
| Frontend Specialist | Next.js, UX, performance |
| DevOps Specialist | Docker, Kubernetes, CI/CD |

## Stack técnica

- **Framework**: Next.js (App Router) + TypeScript, deploy único na **Vercel**
- **Estilo**: Tailwind CSS
- **LLM**: Groq API (free tier) — todos os agentes usam o mesmo provedor gratuito
- **Orquestração**: implementação própria (sem framework externo de agentes), para manter controle total do fluxo e servir de material de discussão técnica
- **Tempo real**: Server-Sent Events (SSE) para transmitir o progresso de cada agente para a UI sem necessidade de infraestrutura adicional (compatível com funções serverless da Vercel)

## Roadmap por fases

Cada fase segue o ciclo: planejar → implementar → testar localmente → deploy de preview na Vercel → validar → só então avançar para a próxima.

- [x] **Fase 0 — Planejamento**: este README e o `CLAUDE.md`
- [x] **Fase 1 — Scaffold base**: projeto Next.js criado, layout estático do escritório virtual (placeholders dos agentes), primeiro deploy na Vercel
- [x] **Fase 2 — Primeiro agente end-to-end**: integração com a Groq API (modelo `llama-3.3-70b-versatile`), Product Manager Agent respondendo via `/api/agents/product-manager`, formulário da home funcional, sem orquestração ainda
- [x] **Fase 3 — Orquestrador e pipeline sequencial**: todos os agentes encadeados (PM → Architect → Database → UX/UI → Business → QA) via `/api/orchestrate`, cada agente usa o contexto acumulado dos anteriores, respostas exibidas em sequência na UI
- [ ] **Fase 4 — Tempo real via SSE**: progresso de cada agente transmitido e exibido ao vivo na UI
- [ ] **Fase 5 — Subagentes**: Architect dispara Backend/Frontend/DevOps Specialist em paralelo e consolida as respostas
- [ ] **Fase 6 — Polimento visual**: avatares, conexões animadas entre agentes, indicadores de "pensando"
- [ ] **Fase 7 — Persistência (opcional)**: histórico de sessões/projetos gerados em banco free tier (Neon/Supabase), se necessário
- [ ] **Fase 8 — Hardening**: tratamento de rate limit do free tier da Groq, retries, estados de erro por agente
- [ ] **Fase 9 — QA final e deploy de produção**: checklist de testes ponta a ponta e promoção preview → produção

## Setup local

```bash
npm install
cp .env.example .env.local   # preencher GROQ_API_KEY
npm run dev
```

### Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `GROQ_API_KEY` | Chave da API da Groq (free tier) usada por todos os agentes |

## Fluxo de deploy

1. Cada fase é implementada e testada localmente primeiro (`npm run lint`, `npx tsc --noEmit`, `npm run build`, validação manual com `npm run dev`/`npm run start`).
2. Um deploy de **preview** é feito na Vercel via CLI (`vercel`) para validar em ambiente real. Previews da Vercel exigem login (Deployment Protection) — a validação de preview é feita via `vercel inspect` ou build log, não por acesso público direto.
3. Só após validar o build, promove-se para produção (`vercel --prod`), publicado em https://ai-software-company-peach.vercel.app.
4. O repositório está no GitHub (https://github.com/junior10soares/ai-software-company) como projeto independente — push manual por enquanto, sem deploy automático por branch configurado ainda.

## O que isso demonstra

- Orquestração real de múltiplos agentes (não um único prompt de chat)
- Comunicação e consolidação de contexto entre agentes e subagentes
- Streaming de progresso em tempo real (SSE) em ambiente serverless
- Planejamento de produto fase a fase com testes antes de cada deploy
- Engenharia full stack (Next.js, TypeScript, integração com LLM, UX de visualização de processo)
