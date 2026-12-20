import * as vscode from 'vscode';
import { resolveViewVersion } from '../../gradle/viewResolver';

/** Creates a view-version hint for a view-qualified condition, if resolvable. */
export function createViewVersionHint(
  root: string | undefined,
  line: number,
  expression: string,
  expressionOffset: number
): vscode.InlayHint | undefined {
  if (!root) return undefined;

  const viewMatch = expression.match(/^\s*([\w.-]+)\s*:/);
  if (!viewMatch) return undefined;

  const version = resolveViewVersion(root, viewMatch[1]);
  if (version === undefined) return undefined;

  const hint = new vscode.InlayHint(
    new vscode.Position(line, expressionOffset + viewMatch[0].length),
    version,
    vscode.InlayHintKind.Type
  );
  hint.paddingLeft = true;
  hint.paddingRight = true;
  return hint;
}
