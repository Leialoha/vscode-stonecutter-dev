import * as vscode from 'vscode';

import { workspaceRoot } from './workspace';

export function runGradleTask(task: string): void {
  const root = workspaceRoot();

  if (!root) return;

  const config = vscode.workspace.getConfiguration('stonecutter');

  const defaultWrapper =
    process.platform === 'win32'
      ? 'gradlew.bat'
      : './gradlew';

  const wrapper = config.get<string>(
    'gradleWrapper',
    defaultWrapper
  );

  const terminal = vscode.window.createTerminal({
    name: `Stonecutter: ${task}`,
    cwd: root
  });

  terminal.show();
  terminal.sendText(`${wrapper} ${task}`);
}