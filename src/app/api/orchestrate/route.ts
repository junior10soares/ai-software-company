import { NextResponse } from "next/server";
import { runOrchestration } from "@/lib/orchestrator";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const message = typeof body?.message === "string" ? body.message.trim() : "";

  if (!message) {
    return NextResponse.json({ error: "Descreva o sistema que você quer criar." }, { status: 400 });
  }

  try {
    const results = await runOrchestration(message);
    return NextResponse.json({ results });
  } catch (error) {
    console.error("[orchestrate]", error);
    return NextResponse.json(
      { error: "Não foi possível concluir a análise da equipe agora. Tente novamente." },
      { status: 502 },
    );
  }
}
