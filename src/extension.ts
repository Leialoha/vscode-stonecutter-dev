import type * as vscode from 'vscode';
import { registerCommands } from './commands';
import { registerDiagnostics } from './diagnostics';
import { initializeGradleRunner } from './gradle/runner';
import { registerLanguageProviders } from './providers';
import { registerStatusBar } from './statusbar';

/** Extension composition root: feature registration only. */
export function activate(context: vscode.ExtensionContext): void {
  initializeGradleRunner(context);
  const refreshInlayHints = registerLanguageProviders(context);
  const refreshDiagnostics = registerDiagnostics(context);
  const refreshStatusBar = registerStatusBar(context);

  registerCommands(context, [refreshInlayHints, refreshDiagnostics, refreshStatusBar]);
}

export function deactivate(): void {
  // VS Code disposes subscriptions registered on ExtensionContext.
}
