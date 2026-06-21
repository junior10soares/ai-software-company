import { Workspace } from "@/components/Workspace";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-zinc-50 dark:bg-black">
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-16">
        <header className="flex flex-col gap-3 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            AI Software Company
          </h1>
          <p className="mx-auto max-w-xl text-sm text-zinc-500 dark:text-zinc-400">
            Descreva o sistema que você quer criar. Uma equipe virtual de agentes de IA vai
            levantar requisitos, definir arquitetura, modelar o banco de dados, desenhar a
            experiência, estimar custos e mapear riscos — tudo de forma visível, em tempo real.
          </p>
        </header>

        <Workspace />
      </main>
    </div>
  );
}
