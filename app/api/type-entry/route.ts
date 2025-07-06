export const runtime = "nodejs";

import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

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
