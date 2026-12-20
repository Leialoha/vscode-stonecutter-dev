import * as vscode from 'vscode';
import {
  workspaceRoot,
  findStonecutterFile,
  readActiveVersion
} from '../gradle/workspace';

export function registerStatusBar(
  context: vscode.ExtensionContext
): () => void {
  const status = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Left,
    80
  );

  status.command = 'stonecutter.setActiveVersion';

  const refresh = () => {
    const root = workspaceRoot();

    if (!root) {
      status.hide();
      return;
    }

    const file = findStonecutterFile(root);

    if (!file) {
      status.hide();
      return;
    }

    const version = readActiveVersion(file);

    status.text = `$(versions) Stonecutter: ${version ?? 'unknown'}`;
    status.tooltip = 'Click to switch the active Stonecutter version';

    status.show();
  };

  context.subscriptions.push(status);

  context.subscriptions.push(
    vscode.workspace.onDidChangeWorkspaceFolders(refresh)
  );

  const watcher = vscode.workspace.createFileSystemWatcher(
    '**/{stonecutter.gradle,stonecutter.gradle.kts,settings.gradle,settings.gradle.kts}'
  );

  watcher.onDidChange(refresh);
  watcher.onDidCreate(refresh);
  watcher.onDidDelete(refresh);

  context.subscriptions.push(watcher);

  refresh();
  return refresh;
}