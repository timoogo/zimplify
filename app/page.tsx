"use client";

import CodeBlockTextarea from "@/components/CodeBlockTextarea";
import { Header } from "@/components/Header";
import TypeSheet from "@/components/TypeDisplay";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";

const defaultType = `
type User = {
  name: string;
  age: number;
}
`;

const genericType = `
type Generic<T> = {
  [key: string]: T;
}
`;

const typeFindTypeGeneric = `
type FindType<A> = A extends string | number | boolean ? A : A extends Array<infer Inner> ? FindType<Inner> : never;
`;

export default function HomePage() {
  const [typeCode, setTypeCode] = useState(defaultType.trim());
  const [openSheet, setOpenSheet] = useState(false);
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setExplanation("");
    setOpenSheet(true);
    setElapsedTime(0);

    // Start timer
    const start = Date.now();
    const id = setInterval(() => {
      setElapsedTime(Math.round((Date.now() - start) / 1000));
    }, 1000);
    setIntervalId(id);

    const res = await fetch("/api/explain-type", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ code: typeCode.trim() }),
    });

    if (!res.ok || !res.body) {
      const text = await res.text();
      console.error("❌ Erreur API côté client :", text);
      alert("Erreur lors de la génération. Vérifie la console.");
      clearInterval(id);
      setLoading(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      setExplanation((prev) => prev + chunk);
    }

    clearInterval(id);
    setIntervalId(null);
    setLoading(false);
  };

  // Nettoyer l'interval si le composant est démonté
  useEffect(() => {
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [intervalId]);

  return (
    <div>
      <Header />
      <div className="flex flex-col items-center justify-center min-h-screen p-10 space-y-6">
        <Select
          onValueChange={(value) => {
            if (value === "default") {
              setTypeCode(defaultType.trim());
            } else if (value === "generic") {
              setTypeCode(genericType.trim());
            }
            else if (value === "findTypeGeneric") {
              setTypeCode(typeFindTypeGeneric.trim());
            }
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Sélectionnez un type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="default">Type par défaut</SelectItem>
            <SelectItem value="generic">Type générique</SelectItem>
            <SelectItem value="findTypeGeneric">Type générique avec FindType</SelectItem>
          </SelectContent>
        </Select>

          {/* debug button open sheet */}
          <button onClick={() => {
             if(!openSheet) {
                setOpenSheet(true)
                console.log("Open Sheet: true");
             } else {
                setOpenSheet(false)
                console.log("Open Sheet: false");
             }
            }
             }>Open Sheet</button>



        <form onSubmit={handleSubmit} className="w-full max-w-2xl space-y-4">
          <CodeBlockTextarea
            code={typeCode}
            editable
            onChange={setTypeCode}
            canEdit={true}
          />
          <button
            type="submit"
            className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Génération en cours..." : "Générer aperçu"}
          </button>
        </form>

        {loading && (
          <p className="text-sm text-gray-500">
            Temps écoulé : {elapsedTime} seconde{elapsedTime > 1 ? "s" : ""}
          </p>
        )}

        {/* {explanation && ( */}
          <TypeSheet
            typeCode={typeCode.trim()}
            open={openSheet}
            explanation={explanation}
            onOpenChange={setOpenSheet}
          />
        {/* )} */}
      </div>
    </div>
  );
}
