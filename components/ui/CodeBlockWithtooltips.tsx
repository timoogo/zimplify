"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Highlight, Language, PrismTheme, Token } from "prism-react-renderer";
import React, { useState } from "react";
import { findAllTernaryRanges } from "@/lib/findAllTernaryRanges";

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
  Inner: "Type intermédiaire extrait via 'infer', souvent utilisé pour représenter un type interne.",
};

function getKeywordExplanation(content: string): string | undefined {
  if (keywords[content]) return keywords[content];
  if (/^<.*>$/.test(content)) return "Déclare un ou plusieurs paramètres génériques.";
  if (/^[A-Z][a-zA-Z0-9]*$/.test(content)) return "Paramètre de type générique.";
  return undefined;
}

function debugHover(tokenContent: string, offset: number, rangeIndex: number) {
  console.log("🟢 Hover token");
  console.log("  ▶ Content:", tokenContent);
  console.log("  ▶ Start offset:", offset);
  console.log("  ▶ In combined range index:", rangeIndex !== -1 ? rangeIndex : "none");
}

const customTheme: PrismTheme = {
  plain: {
    color: "white",
    backgroundColor: "black",
  },
  styles: [
    { types: ["string"], style: { color: "red" } },
    { types: ["keyword"], style: { color: "#ff7b72", fontStyle: "italic" } },
    { types: ["function"], style: { color: "#dcdcaa" } },
  ],
};

export function CodeBlockWithTooltips({
  code,
  language = "typescript",
}: {
  code: string;
  language?: Language;
}) {
  const allRanges = findAllTernaryRanges(code);
  console.log("🟡 Combined ternary + conditional ranges:", allRanges);

  const [activeRange, setActiveRange] = useState<number | null>(null);

  let searchOffset = 0;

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
          {tokens.map((line, i) => {
            const isInActiveRange =
              activeRange !== null &&
              allRanges[activeRange] &&
              searchOffset >= allRanges[activeRange].start &&
              searchOffset <= allRanges[activeRange].end;

            return (
              <div
                key={i}
                {...getLineProps({ line })}
                style={{
                  backgroundColor: isInActiveRange ? "rgba(255,255,255,0.1)" : undefined,
                }}
              >
                {line.map((token, tokenIndex) => {
                  const tokenStartOffset = code.indexOf(token.content, searchOffset);

                  const rangeIndex = allRanges.findIndex(
                    (range) =>
                      tokenStartOffset >= range.start && tokenStartOffset <= range.end
                  );

                  const explanation = getKeywordExplanation(token.content ?? "");

                  const handleEnter = () => {
                    debugHover(token.content, tokenStartOffset, rangeIndex);
                    if ((token.content === "?" || token.content === ":") && rangeIndex !== -1) {
                      console.log("Hover combined block:", allRanges[rangeIndex].code);
                      setActiveRange(rangeIndex);
                    }
                  };

                  const handleLeave = () => {
                    setActiveRange(null);
                  };

                  if (tokenStartOffset !== -1) {
                    searchOffset = tokenStartOffset + token.content.length;
                  }

                  if (explanation) {
                    return (
                      <Tooltip key={tokenIndex}>
                        <TooltipTrigger asChild>
                          <span
                            {...getTokenProps({ token })}
                            onMouseEnter={handleEnter}
                            onMouseLeave={handleLeave}
                            className="inline-block underline decoration-dotted cursor-help"
                          >
                            {token.content}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>{explanation}</TooltipContent>
                      </Tooltip>
                    );
                  }

                  return (
                    <span
                      key={tokenIndex}
                      {...getTokenProps({ token })}
                      onMouseEnter={handleEnter}
                      onMouseLeave={handleLeave}
                    />
                  );
                })}
              </div>
            );
          })}
        </pre>
      )}
    </Highlight>
  );
}
