import ts from "typescript";
import { parse } from "@babel/parser";
import traverse from "@babel/traverse";

export type TernaryRange = {
  start: number;
  end: number;
  code: string;
};

export function findAllTernaryRanges(code: string): TernaryRange[] {
  const ranges: TernaryRange[] = [];

  // ✅ Babel — runtime ternaries
  try {
    const babelAst = parse(code, {
      sourceType: "module",
      plugins: ["typescript", "jsx"],
    });

    traverse(babelAst, {
      ConditionalExpression(path) {
        const { start, end } = path.node;
        if (typeof start === "number" && typeof end === "number") {
          ranges.push({
            start,
            end,
            code: code.slice(start, end),
          });
        }
      },
    });
  } catch (err) {
    console.error("❌ Babel parse failed:", err);
  }

  // ✅ TypeScript — conditional types
  try {
    const tsSourceFile = ts.createSourceFile(
      "temp.ts",
      code,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TS
    );

    function visit(node: ts.Node) {
      if (ts.isConditionalTypeNode(node)) {
        const start = node.getStart();
        const end = node.getEnd();

        ranges.push({
          start,
          end,
          code: code.slice(start, end),
        });
      }
      ts.forEachChild(node, visit);
    }

    visit(tsSourceFile);
  } catch (err) {
    console.error("❌ TS parse failed:", err);
  }

  return ranges;
}
