"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Label } from "@radix-ui/react-label";
import { toast } from "sonner";

export default function SaveTypeDialog({ typeCode, explanation }: { typeCode: string; explanation: string }) {
  const [title, setTitle] = useState("TypeEntry");
  const [codeBlock, setCodeBlock] = useState(typeCode);
  const [options, setOptions] = useState("{}");
  const [exp, setExp] = useState(explanation);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const formattedExplanation = `✅ Explication
${exp}

💡 Exemple concret
code.ts
${codeBlock}

👉 Résumé express
${title}`;

    try {
      const res = await fetch("/api/type-entry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          codeBlock,
          options,
          explanation: formattedExplanation,
        }),
      });

      if (res.ok) {
        toast.success("✅ Type sauvegardé avec succès !");
      } else if (res.status === 409) {
        toast.error("🚫 Ce type existe déjà !");
      } else {
        toast.error(`💥 Erreur inattendue (${res.status})`);
      }
    } catch (err) {
      console.error("💥 Erreur réseau :", err);
      toast.error("Erreur réseau ou serveur.");
    }
  };

  useEffect(() => {
    setExp(explanation);
  }, [explanation]);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">Sauvegarder ce type</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sauvegarder le type</DialogTitle>
          <DialogDescription>
            Remplis les informations avant d’enregistrer.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <Label>Titre</Label>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titre" />
          <Label>Code TypeScript</Label>
          <Textarea value={codeBlock} onChange={(e) => setCodeBlock(e.target.value)} placeholder="Code TypeScript" />
          <Label>Explication</Label>
          <Textarea value={exp} onChange={(e) => setExp(e.target.value)} placeholder="Explication" />
          <Label>Options JSON</Label>
          <Textarea value={options} onChange={(e) => setOptions(e.target.value)} placeholder="Options JSON" />
          <Button type="submit">Sauvegarder</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
