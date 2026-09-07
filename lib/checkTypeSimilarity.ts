import * as ts from "typescript";

/**
 * Parse un bloc TypeScript et retourne un tableau des types des propriétés (sans nom)
 */
export function extractPropTypes(code: string): string[] | null {
  try {
    const sourceFile = ts.createSourceFile("temp.ts", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

    const propTypes: string[] = [];

    function visit(node: ts.Node) {
      if (ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node)) {
        let members: ts.NodeArray<ts.TypeElement> | undefined;

        if (ts.isTypeAliasDeclaration(node) && ts.isTypeLiteralNode(node.type)) {
          members = node.type.members;
        } else if (ts.isInterfaceDeclaration(node)) {
          members = node.members;
        }

        if (members) {
          members.forEach(member => {
            if (ts.isPropertySignature(member) && member.type) {
              propTypes.push(member.type.getText());
            } else if (ts.isIndexSignatureDeclaration(member)) {
              propTypes.push("index_signature");
            }
          });
        }
      }

      ts.forEachChild(node, visit);
    }

    ts.forEachChild(sourceFile, visit);

    return propTypes.length ? [...propTypes].sort() : null;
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

/**
 * Génère une signature exploitable pour stockage
 */
export function getSignature(code: string): string | null {
  const types = extractPropTypes(code);
  return types ? types.join(",") : null;
}

/**
 * Détecte si le type est "complexe" (intersection, union, generic, index signature, mapped type)
 */
export function isComplexType(code: string): boolean {
  try {
    const sourceFile = ts.createSourceFile("temp.ts", code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

    let isComplex = false;

    function visit(node: ts.Node) {
      if (ts.isTypeAliasDeclaration(node)) {
        // Type générique
        if (node.typeParameters && node.typeParameters.length > 0) {
          isComplex = true;
        }

        // Intersection ou union
        if (ts.isIntersectionTypeNode(node.type) || ts.isUnionTypeNode(node.type)) {
          isComplex = true;
        }

        // Type literal (pour aller chercher index signature ou mapped type)
        if (ts.isTypeLiteralNode(node.type)) {
          for (const member of node.type.members) {
            if (ts.isIndexSignatureDeclaration(member)) {
              isComplex = true;
            }
            if (ts.isMappedTypeNode(member)) {
              isComplex = true;
            }
          }
        }

        // Mapped type directement
        if (ts.isMappedTypeNode(node.type)) {
          isComplex = true;
        }
      }

      // Parcours récursif
      ts.forEachChild(node, visit);
    }

    ts.forEachChild(sourceFile, visit);

    return isComplex;
  } catch (err) {
    console.error("💥 Erreur isComplexType:", err);
    return false;
  }
}
