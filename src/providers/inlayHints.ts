import * as vscode from 'vscode';
import { STONECUTTER_LANGUAGES } from '../shared/languages';
import { createImplicitAndHints } from './inlayHints/implicitAnd';
import { createViewVersionHint } from './inlayHints/viewVersion';

const DIRECTIVE_PATTERN =
  /^\s*(?:\*\/)?\/\/\?(?:\})?\s*(?:if|elif|else\s+if)\s+(.+)$/;

/** Registers and manages Stonecutter's virtual editor hints. */
export function registerInlayHints(
  context: vscode.ExtensionContext
): () => void {
  const refreshEmitter = new vscode.EventEmitter<void>();
  context.subscriptions.push(refreshEmitter);

  const provider: vscode.InlayHintsProvider = {
    onDidChangeInlayHints: refreshEmitter.event,

    provideInlayHints(document, range) {
      const enabled = vscode.workspace
        .getConfiguration('stonecutter')
        .get<boolean>('inlayHints.enabled', true);
      if (!enabled) return [];

      const root = vscode.workspace.getWorkspaceFolder(document.uri)?.uri.fsPath;
      const hints: vscode.InlayHint[] = [];

      for (let line = range.start.line; line <= range.end.line; line++) {
        const text = document.lineAt(line).text;
        const match = text.match(DIRECTIVE_PATTERN);
        if (!match) continue;

        const expression = match[1];
        const expressionOffset = text.indexOf(expression);

        const viewHint = createViewVersionHint(
          root, line, expression, expressionOffset
        );
        if (viewHint) hints.push(viewHint);

        hints.push(...createImplicitAndHints(line, expression, expressionOffset));
      }

      return hints;
    }
  };

  context.subscriptions.push(
    vscode.languages.registerInlayHintsProvider(
      STONECUTTER_LANGUAGES.map(language => ({ language })),
      provider
    ),
    vscode.workspace.onDidChangeConfiguration(event => {
      if (event.affectsConfiguration('stonecutter.inlayHints.enabled')) {
        refreshEmitter.fire();
      }
    })
  );

  return () => refreshEmitter.fire();
}
