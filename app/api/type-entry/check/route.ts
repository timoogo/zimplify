import { prisma } from "@/lib/prisma";
import { getSignature } from "@/lib/checkTypeSimilarity";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { codeBlock } = body;

    const signature = getSignature(codeBlock);
    if (!signature) {
      return new Response("Invalid type", { status: 400 });
    }

    const entries = await prisma.typeEntry.findMany({
      select: { codeBlock: true, explanation: true },
    });

    const existingSignatures = entries
      .map((e: { codeBlock: string }) => getSignature(e.codeBlock))
      .filter(Boolean);

    if (existingSignatures.includes(signature)) {
      return new Response(JSON.stringify({ exists: true, explanation: entries.find((e: { codeBlock: string }) => getSignature(e.codeBlock) === signature)?.explanation }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ exists: false }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("💥 Erreur check type:", err);
    return new Response("Erreur interne", { status: 500 });
  }
}
