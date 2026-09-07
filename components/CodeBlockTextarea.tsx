"use client";

import { CodeBlock } from "@/components/ui/code-block";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Button } from "./ui/button";

interface CodeBlockTextareaProps {
  code: string;
  editable?: boolean;
  canEdit?: boolean;
  language?: string;
  onChange?: (value: string) => void;
  filename?: string;
}

export default function CodeBlockTextarea({
  code,
  editable = false,
  canEdit = true,
  language = "ts",
  onChange,
  filename = "code.ts",
}: CodeBlockTextareaProps) {
  const [isEditable, setIsEditable] = useState(editable);

  const toggleEditable = () => {
    setIsEditable((prev) => !prev);
  };

  return (
    <div className="flex flex-col gap-2">
      {isEditable ? (
        <>
          <Textarea
            value={code}
            onChange={(e) => onChange?.(e.target.value)}
            className="font-mono min-h-[200px]"
          />
          {canEdit && (
            <Button type="button" variant="outline" onClick={toggleEditable}>
              {isEditable ? "Désactiver l'édition" : "Activer l'édition"}
            </Button>
          )}
        </>
      ) : (
        <>
          <CodeBlock code={code} language={language} filename={filename} />
          {canEdit && (
            <Button type="button" variant="outline" onClick={toggleEditable}>
              {isEditable ? "Désactiver l'édition" : "Activer l'édition"}
            </Button>
          )}
        </>
      )}
    </div>
  );
}
