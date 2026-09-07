import { NextRequest } from "next/server";

const ollamaUrl = process.env.OLLAMA_URL ?? "http://ollama:11434";

export async function POST(req: NextRequest) {
  const { code } = await req.json();
  const prompt = `
Explique très simplement ce type TypeScript en français. La réponse doit être courte et structurée **exactement** ainsi (et remplis chaque section !) :

✅ Explication
Une ou deux phrases claires et concises.

💡 Exemple concret
Un petit exemple minimal en code TypeScript (juste le code, pas de texte).

👉 Résumé express
Une phrase résumé encore plus courte.

⚠️ N'ajoute rien d'autre. Ne répète pas la consigne ni le type.

Le type à expliquer est : ${code}
`;

  const ollamaRes = await fetch(`${ollamaUrl}/api/generate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.MODEL,
      prompt,
      stream: true,
    }),
  });

  const reader = ollamaRes.body?.getReader();
  if (!reader) {
    return new Response("Pas de flux reçu depuis Ollama", { status: 500 });
  }

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const transformStream = new ReadableStream({
    async start(controller) {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter(Boolean);

        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.response) {
              // Vérifier début d'une répétition
              if (
                parsed.response.includes("Le type à expliquer est") ||
                parsed.response.includes("⚠️ N'ajoute rien d'autre")
              ) {
                console.log("⛔️ Détection répétition, fermeture du stream");
                controller.close();
                return;
              }

              controller.enqueue(encoder.encode(parsed.response));
            }
          } catch (err) {
            console.error("❌ Erreur parsing JSON line:", err);
          }
        }
      }

      controller.close();
    },
  });

  return new Response(transformStream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
