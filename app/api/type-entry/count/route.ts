import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // adapte ce chemin selon ton projet

export async function GET() {
  try {
    const count = await prisma.typeEntry.count();
    return NextResponse.json({ count });
  } catch (error) {
    console.error("Erreur API count type entries", error);
    return NextResponse.json({ message: "Erreur interne" }, { status: 500 });
  }
}
