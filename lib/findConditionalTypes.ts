import ts from "typescript";

export type TernaryRange = {
  start: number;
  end: number;
  code: string;
};

export function findConditionalTypeRanges(code: string): TernaryRange[] {
  const sourceFile = ts.createSourceFile(
    "temp.ts",
    code,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS
  );

  const ranges: TernaryRange[] = [];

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

  visit(sourceFile);

  return ranges;
}
