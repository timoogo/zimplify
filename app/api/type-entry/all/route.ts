import { prisma } from "@/lib/prisma";
import { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const entries = await prisma.typeEntry.findMany({
      select: { id: true, title: true, explanation: true, codeBlock: true },
      orderBy: { createdAt: "desc" },
    });

    return new Response(JSON.stringify(entries), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("💥 Erreur API all types:", err);
    return new Response("Erreur interne", { status: 500 });
  }
}
