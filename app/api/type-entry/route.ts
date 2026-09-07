export const runtime = "nodejs";

import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";
import { extractPropTypes, isTypeAlreadyExists } from "@/lib/checkTypeSimilarity";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { codeBlock } = body;

    // 🔥 Récupérer toutes les signatures existantes
    const allEntries = await prisma.typeEntry.findMany({
      select: { codeBlock: true },
    });

    const existingSignatures: string[] = [];
    for (const entry of allEntries) {
      const props = extractPropTypes(entry.codeBlock);
      if (props) {
        existingSignatures.push(props.join(","));
      }
    }

    // 🔥 Check similarité
    if (isTypeAlreadyExists(codeBlock, existingSignatures)) {
      return new Response("Ce type existe déjà.", { status: 409 });
    }

    // ✅ Si unique, on enregistre
    const entry = await prisma.typeEntry.create({
      data: {
        title: body.title,
        codeBlock: body.codeBlock,
        options: body.options,
        explanation: body.explanation,
      },
    });

    return new Response(JSON.stringify(entry), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("💥 ERREUR API type-entry :", err);
    return new Response("Internal Server Error", { status: 500 });
  }
}
