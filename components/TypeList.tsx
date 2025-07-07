"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

interface TypeEntry {
  id: string;
  title: string;
  explanation: string;
  codeBlock: string;
}

export default function TypeList({
  filter,
  onView,
}: {
  filter: string;
  onView: (entry: TypeEntry) => void;
}) {
  const [types, setTypes] = useState<TypeEntry[]>([]);

  useEffect(() => {
    const checkHasTypes = async () => {
      const res = await fetch("/api/type-entry/count");
      if (!res.ok) {
        console.error("Erreur API count");
        return false;
      }
      const data = await res.json();
      return data.count > 0;
    };

    const fetchTypes = async () => {
      const hasTypes = await checkHasTypes();
      if (!hasTypes) {
        console.warn("⚠️ DB vide, on skip le fetch des types.");
        setTypes([]);
        return;
      }

      const res = await fetch("/api/type-entry/all");
      if (!res.ok) {
        console.error("Erreur API get all types");
        return;
      }
      const data = await res.json();
      setTypes(data);
    };

    fetchTypes();
  }, []);

  // Filtrage simple
  const filtered = types.filter((entry) =>
    entry.codeBlock.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="w-full max-w-2xl space-y-2">
      {filtered.length === 0 && (
        <p className="text-gray-500 text-sm">Aucun type correspondant trouvé.</p>
      )}

      {filtered.map((entry) => (
        <div
          key={entry.id}
          className="flex items-center justify-between border rounded p-2"
        >
          <div className="flex-1 overflow-hidden">
            <p className="font-medium truncate">{entry.title}</p>
            <pre className="text-xs text-gray-500 truncate">
              {entry.codeBlock}
            </pre>
          </div>
          <Button
            variant="outline"
            className="ml-2"
            onClick={() => onView(entry)}
          >
            Voir
          </Button>
        </div>
      ))}
    </div>
  );
}
