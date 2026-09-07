"use client";

import ElapsedTime from "@/components/ElapsedTime";
import { Header } from "@/components/Header";
import TypeSheet from "@/components/TypeDisplay";
import TypeEditor from "@/components/TypeEditor";
import TypeList from "@/components/TypeList";
import TypeSelector from "@/components/TypeSelector";
import { Button } from "@/components/ui/button";
import { CodeBlockWithTooltips } from "@/components/ui/CodeBlockWithtooltips";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function HomePage() {
  const [typeCode, setTypeCode] = useState("");
  const [openSheet, setOpenSheet] = useState(false);
  const [loading, setLoading] = useState(false);
  const [explanation, setExplanation] = useState("");
  const [elapsedTime, setElapsedTime] = useState(0);
  const [intervalId, setIntervalId] = useState<NodeJS.Timeout | null>(null);
  const [typeExists, setTypeExists] = useState(false);
  const [isEditing, setIsEditing] = useState(true);


  const checkIfTypeExists = async (code: string) => {
    if (!code.trim()) {
      setTypeExists(false);
      return { exists: false, explanation: "" };
    }

    const res = await fetch("/api/type-entry/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codeBlock: code }),
    });

    if (!res.ok) {
      console.error("Erreur API check type");
      setTypeExists(false);
      return { exists: false, explanation: "" };
    }

    const data = await res.json();
    setTypeExists(data.exists);
    return { exists: data.exists, explanation: data.explanation ?? "" };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { exists, explanation: dbExplanation } = await checkIfTypeExists(
      typeCode.trim()
    );

    if (exists) {
      toast("🚫 Ce type existe déjà !", {
        action: {
          label: "Voir",
          onClick: () => {
            setExplanation(dbExplanation);
            setOpenSheet(true);
          },
        },
      });
      return;
    }

    setLoading(true);
    setExplanation("");
    setOpenSheet(true);
    setElapsedTime(0);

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
      toast.error("💥 Erreur lors de la génération. Vérifie la console.");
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

  // ⚠️ Checker existence quand typeCode change
  useEffect(() => {
    checkIfTypeExists(typeCode);
  }, [typeCode]);

  // Nettoyer l'interval si démonté
  useEffect(() => {
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [intervalId]);

  return (
    <div>
      <Header />
      <div className="flex flex-col items-center justify-center min-h-screen p-10 space-y-6">
        <TypeSelector onChange={setTypeCode} />
        <Button
          onClick={() => setIsEditing((prev) => !prev)}
          variant="outline"
          className="mb-2"
        >
          {isEditing ? "Afficher en lecture seule" : "Éditer"}
        </Button>

        {isEditing ? (
          <TypeEditor
            typeCode={typeCode}
            setTypeCode={setTypeCode}
            onSubmit={handleSubmit}
            loading={loading}
            disabled={loading || typeExists}
          />
        ) : (
          <CodeBlockWithTooltips code={typeCode} language="typescript" />
        )}

        <ElapsedTime elapsedTime={elapsedTime} loading={loading} />
        <TypeList
          filter={typeCode}
          onView={(entry) => {
            setExplanation(entry.explanation);
            setTypeCode(entry.codeBlock);
            setOpenSheet(true);
          }}
        />
        <TypeSheet
          typeCode={typeCode.trim()}
          open={openSheet}
          explanation={explanation}
          onOpenChange={setOpenSheet}
        />
      </div>
    </div>
  );
}
