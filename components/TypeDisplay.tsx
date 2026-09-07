"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import CodeBlockTextarea from "./CodeBlockTextarea";
import SaveTypeDialog from "./saveTypeToDb";
import { useState } from "react";
import { toast } from "sonner";

type TypeSheetProps = {
  typeCode: string;
  explanation: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function TypeSheet({
  typeCode,
  explanation,
  open,
  onOpenChange,
}: TypeSheetProps) {
  const [exampleData, setExampleData] = useState<string | null>(null);
  const [loadingExample, setLoadingExample] = useState(false);

  const handleGenerateExample = async () => {
    setLoadingExample(true);
    setExampleData(null);
    try {
      const res = await fetch("/api/generate-example", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: typeCode }),
      });

      if (!res.ok) {
        throw new Error("La génération de l'exemple a échoué.");
      }

      const data = await res.json();
      // Essayer de parser et de reformater pour une belle indentation
      try {
        const parsed = JSON.parse(data.example);
        setExampleData(JSON.stringify(parsed, null, 2));
      } catch {
        setExampleData(data.example); // Fallback si le JSON est malformé
      }
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Une erreur est survenue."
      );
    } finally {
      setLoadingExample(false);
    }
  };

  // Fonction qui découpe l'explication en morceaux texte / code
  const parseExplanation = (exp: string) => {
    const parts: { type: "text" | "code"; content: string }[] = [];
    const regex = /```(?:ts|typescript)?\n([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(exp)) !== null) {
      if (match.index > lastIndex) {
        parts.push({
          type: "text",
          content: exp.slice(lastIndex, match.index),
        });
      }
      parts.push({
        type: "code",
        content: match[1].trim(),
      });
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < exp.length) {
      parts.push({
        type: "text",
        content: exp.slice(lastIndex),
      });
    }

    return parts;
  };

  const explanationParts = parseExplanation(explanation);

  function renderExplanationParts(
    parts: { type: "text" | "code"; content: string }[]
  ) {
    return parts.map((part, idx) => {
      if (part.type === "code") {
        return (
          <div key={idx} className="my-4">
            <CodeBlockTextarea
              code={part.content}
              editable={false}
              language="typescript"
              canEdit={false}
            />
          </div>
        );
      }

      return (
        <p
          key={idx}
          className="whitespace-pre-wrap text-sm mb-2 px-2 text-justify"
        >
          {part.content}
        </p>
      );
    });
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          setExampleData(null); // Reset l'exemple à la fermeture
        }
        onOpenChange(isOpen);
      }}
    >
      <SheetContent side="right" className="overflow-y-auto w-[1000px]">
        <SheetHeader>
          <SheetTitle>Détails du type</SheetTitle>
          <SheetDescription>
            Aperçu du code TypeScript et explication générée par Ollama.
          </SheetDescription>
        </SheetHeader>

        <div className="grid flex-1 auto-rows-min gap-6 px-1">
          <div>
            <h3 className="font-semibold mb-2">Code TypeScript</h3>
            <CodeBlockTextarea code={typeCode} editable={false} />
          </div>

          <div>
            <h3 className="font-semibold mb-2">Explication</h3>
            {renderExplanationParts(explanationParts)}
          </div>

          {exampleData && (
            <div>
              <h3 className="font-semibold mb-2">Exemple de données</h3>
              <CodeBlockTextarea
                code={exampleData}
                language="json"
                editable={false}
              />
            </div>
          )}
        </div>

        <SheetFooter>
          <SheetFooter>
            <SheetClose asChild>
              <Button variant="outline">Fermer</Button>
            </SheetClose>

            <Button
              onClick={handleGenerateExample}
              disabled={loadingExample || !typeCode}
            >
              {loadingExample ? "Génération..." : "Générer un exemple"}
            </Button>

            <SaveTypeDialog typeCode={typeCode} explanation={explanation} />
          </SheetFooter>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
