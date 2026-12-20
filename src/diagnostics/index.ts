import * as vscode from 'vscode';
import { STONECUTTER_LANGUAGES } from '../shared/languages';
import { validateConditionalBlocks } from './blockValidator';

/** Owns the lifecycle of Stonecutter diagnostics for open documents. */
export function registerDiagnostics(context: vscode.ExtensionContext): () => void {
  const collection = vscode.languages.createDiagnosticCollection('stonecutter');
  context.subscriptions.push(collection);

  const update = (document: vscode.TextDocument): void => {
    if (!(STONECUTTER_LANGUAGES as readonly string[]).includes(document.languageId)) {
      return;
    }

    collection.set(document.uri, validateConditionalBlocks(document));
  };

  context.subscriptions.push(
    vscode.workspace.onDidOpenTextDocument(update),
    vscode.workspace.onDidChangeTextDocument(event => update(event.document)),
    vscode.workspace.onDidSaveTextDocument(update),
    vscode.workspace.onDidCloseTextDocument(document => collection.delete(document.uri))
  );

  const refresh = (): void => {
    for (const document of vscode.workspace.textDocuments) update(document);
  };

  refresh();
  return refresh;
}
