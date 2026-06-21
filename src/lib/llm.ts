import Groq from "groq-sdk";

const GROQ_MODEL = "llama-3.3-70b-versatile";

let client: Groq | null = null;

function getClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY não configurada");
  }
  if (!client) {
    client = new Groq({ apiKey });
  }
  return client;
}

export async function generateAgentReply(systemInstruction: string, userMessage: string): Promise<string> {
  const groq = getClient();
  const response = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages: [
      { role: "system", content: systemInstruction },
      { role: "user", content: userMessage },
    ],
  });
  const text = response.choices[0]?.message?.content;
  if (!text) {
    throw new Error("Resposta vazia do modelo");
  }
  return text;
}
