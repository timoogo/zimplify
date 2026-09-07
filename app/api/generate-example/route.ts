import { NextRequest } from "next/server";

const ollamaUrl = process.env.OLLAMA_URL ?? "http://ollama:11434";

export async function POST(req: NextRequest) {
  try {
    const { code } = await req.json();

    // Un prompt spécifiquement conçu pour générer un exemple de données
    const escapedCode = code.replace(/`/g, "\\`");

    const prompt = `
    Génère un exemple de données réaliste au format JSON qui correspond à ce type TypeScript.
    Réponds UNIQUEMENT avec le bloc de code JSON, sans aucun texte explicatif, formatage markdown ou commentaire.
    
    Le type est :
    \`\`\`typescript
    ${escapedCode}
    \`\`\`
    
    JSON attendu :
    `;
    

    const ollamaRes = await fetch(`${ollamaUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.MODEL,
        prompt,
        stream: false, // Pas besoin de streamer pour un objet JSON simple
        format: "json", // Demander explicitement du JSON si le modèle le supporte
      }),
    });

    if (!ollamaRes.ok) {
      throw new Error(`Erreur Ollama: ${ollamaRes.statusText}`);
    }

    const data = await ollamaRes.json();

    // On retourne directement la réponse qui devrait être le JSON
    return new Response(JSON.stringify({ example: data.response }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (err) {
    console.error("💥 Erreur API generate-example:", err);
    return new Response("Erreur interne lors de la génération de l'exemple.", { status: 500 });
  }
}
