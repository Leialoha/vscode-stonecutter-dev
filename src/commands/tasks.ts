import * as vscode from 'vscode';

import { runGradleTask } from '../gradle/runner';

export function registerTaskCommands(
  context: vscode.ExtensionContext
): void {
  context.subscriptions.push(
    vscode.commands.registerCommand(
      'stonecutter.runTask',
      async () => {
        const task = await vscode.window.showQuickPick(
          [
            'tasks',
            'build',
            'buildAll',
            'chiseledBuild',
            'Reset active project'
          ],
          {
            placeHolder: 'Choose a Stonecutter / Gradle task'
          }
        );

        if (task) {
          runGradleTask(task);
        }
      }
    )
  );
}