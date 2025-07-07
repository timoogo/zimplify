"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Highlight, Language, PrismTheme, Token } from "prism-react-renderer";
import React from "react";

const keywords: Record<string, string> = {
  infer: "Infère un type dans un type conditionnel.",
  extends: "Contraint ou conditionne un type.",
  keyof: "Récupère les clés d’un type comme union.",
  typeof: "Prend le type d'une valeur existante.",
  readonly: "Rend la propriété immuable.",
  as: "Renomme une clé ou transforme une clé.",
  unique: "Déclare un symbol unique.",
  never: "Type impossible, aucune valeur.",
  unknown: "Type inconnu, plus sûr que any.",
  any: "Type permissif, désactive le typage.",
  void: "Indique qu’aucune valeur n’est retournée.",
};

const customTheme: PrismTheme = {
  plain: {
    color: "white",
    backgroundColor: "black",
  },
  styles: [
    {
      types: ["string"],
      style: { color: "red" },
    },
    {
      types: ["keyword"],
      style: { color: "#ff7b72", fontStyle: "italic" },
    },
    {
      types: ["function"],
      style: { color: "#dcdcaa" },
    },
  ],
};

export function CodeBlockWithTooltips({
  code,
  language = "typescript",
}: {
  code: string;
  language?: Language;
}) {
  return (
    <Highlight theme={customTheme} code={code} language={language}>
      {({
        className,
        style,
        tokens,
        getLineProps,
        getTokenProps,
      }: {
        className: string;
        style: React.CSSProperties;
        tokens: readonly Token[][];
        getLineProps: (input: { line: Token[]; key?: React.Key }) => any;
        getTokenProps: (input: { token: Token; key?: React.Key }) => any;
      }) => (
        <pre
          className={className}
          style={{
            ...style,
            padding: "20px",
            borderRadius: "8px",
            overflowX: "auto",
          }}
        >
          {tokens.map((line, i) => (
            <div key={i} {...getLineProps({ line })}>
              {line.map((token, tokenIndex) => {
                const explanation = keywords[token.content ?? ""];
                if (explanation) {
                  return (
                    <Tooltip key={tokenIndex}>
                      <TooltipTrigger asChild>
                        <span
                          {...getTokenProps({ token })}
                          onMouseEnter={() =>
                            console.log("Hovered keyword:", token.content)
                          }
                          className="inline-block underline decoration-dotted cursor-help"
                        >
                          {token.content}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>{explanation}</TooltipContent>
                    </Tooltip>
                  );
                }
                return <span key={tokenIndex} {...getTokenProps({ token })} />;
              })}
            </div>
          ))}
        </pre>
      )}
    </Highlight>
  );
}
