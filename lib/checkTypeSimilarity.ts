import * as ts from "typescript";

/**
 * Parse un code block TypeScript et retourne un tableau des types des propriétés (avec index signature)
 */
export function extractPropTypes(code: string): string[] | null {
  try {
    const sourceFile = ts.createSourceFile("temp.ts", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

    let propTypes: string[] = [];

    function visit(node: ts.Node) {
      if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
        if (ts.isTypeAliasDeclaration(node) && node.type && ts.isTypeLiteralNode(node.type)) {
          node.type.members.forEach(member => {
            if (ts.isPropertySignature(member) && member.type) {
              propTypes.push(member.type.getText());
            }
            if (ts.isIndexSignatureDeclaration(member)) {
              propTypes.push("index_signature");
            }
          });
        }
        if (ts.isInterfaceDeclaration(node) && node.members) {
          node.members.forEach(member => {
            if (ts.isPropertySignature(member) && member.type) {
              propTypes.push(member.type.getText());
            }
            if (ts.isIndexSignatureDeclaration(member)) {
              propTypes.push("index_signature");
            }
          });
        }
      }
      ts.forEachChild(node, visit);
    }

    ts.forEachChild(sourceFile, visit);

    return propTypes.length ? propTypes.sort() : null;
  } catch (err) {
    console.error("💥 Erreur parsing TypeScript:", err);
    return null;
  }
}

/**
 * Compare un nouveau code block à une liste de signatures déjà existantes
 */
export function isTypeAlreadyExists(newCode: string, existingSignatures: string[]): boolean {
  const newTypes = extractPropTypes(newCode);
  if (!newTypes) return false;

  const newSignature = newTypes.join(",");

  return existingSignatures.includes(newSignature);
}
