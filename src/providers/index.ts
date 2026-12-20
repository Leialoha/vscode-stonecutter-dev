import type * as vscode from 'vscode';
import { registerCompletionProvider } from './completion';
import { registerInlayHints } from './inlayHints';

/** Registers editor language features. */
export function registerLanguageProviders(context: vscode.ExtensionContext): () => void {
  registerCompletionProvider(context);
  return registerInlayHints(context);
}
