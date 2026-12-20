import * as vscode from 'vscode';
import { runGradleTask } from '../gradle/runner';

import { parseVersions } from '../gradle/versions';
import { findStonecutterFile, readActiveVersion, workspaceRoot } from '../gradle/workspace';

export function registerVersionCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('stonecutter.setActiveVersion', async () => {
      const root = workspaceRoot();

      if (!root) return;

      const file = findStonecutterFile(root);

      if (!file) {
        vscode.window.showWarningMessage(
          'No stonecutter.gradle(.kts) found in the workspace root.',
        );
        return;
      }

      const versions = parseVersions(root);

      if (!versions.length) {
        vscode.window.showWarningMessage('No Stonecutter versions found.');
        return;
      }

      const current = readActiveVersion(file);

      const selected = await vscode.window.showQuickPick(
        versions.map((version) => ({
          description: version === current ? 'Current active version' : undefined,
          label: version,
        })),
        {
          placeHolder: 'Choose the active Stonecutter version',
        },
      );

      if (!selected) return;

      runGradleTask(`"Set active project to ${selected.label}"`);

      vscode.window.showInformationMessage(
        `Starting Stonecutter checkout for ${selected.label} in the background.`,
      );
    }),
  );
}
