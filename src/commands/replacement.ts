import * as vscode from 'vscode';
import { promptForCondition } from './shared/prompts';
import { replaceSelection } from './shared/selection';

export function registerReplacementCommands(
  context: vscode.ExtensionContext
): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('stonecutter.wrapReplacement', async () => {
      const condition = await promptForCondition('Replacement condition', '>=1.21.4');
      if (condition === undefined) return;

      const from = await vscode.window.showInputBox({
        prompt: 'Text to replace (left side)',
        value: 'OldName'
      });
      if (from === undefined) return;

      const to = await vscode.window.showInputBox({
        prompt: 'Replacement text (right side)',
        value: 'NewName'
      });
      if (to === undefined) return;

      await replaceSelection(selected =>
        `//~ if ${condition} '${from}' -> '${to}' {\n${selected}\n//~}`
      );
    })
  );
}
