// app/api/test-ollama/route.ts
const ollamaUrl = process.env.OLLAMA_URL ?? "http://ollama:11434";

export async function GET() {
  const prompt = `Écris-moi une courte phrase inspirante.`;

  const response = await fetch(`${ollamaUrl}/api/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.MODEL,
      prompt: prompt,
      stream: false,
    }),
  });

  const data = await response.json();

  return new Response(JSON.stringify({ response: data.response }), {
    headers: { "Content-Type": "application/json" },
  });
}
