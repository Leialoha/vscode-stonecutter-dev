import * as vscode from 'vscode';

export function registerRefreshCommand(
  context: vscode.ExtensionContext,
  refreshers: readonly (() => void)[]
): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('stonecutter.refresh', () => {
      for (const refresh of refreshers) refresh();
      vscode.window.setStatusBarMessage('Stonecutter project refreshed.', 2500);
    })
  );
}
