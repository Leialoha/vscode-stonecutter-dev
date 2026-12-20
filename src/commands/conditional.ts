import * as vscode from 'vscode';
import { promptForCondition } from './shared/prompts';
import { replaceSelection } from './shared/selection';

export function registerConditionalCommands(
  context: vscode.ExtensionContext
): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('stonecutter.wrapIf', async () => {
      const defaultCondition = vscode.workspace
        .getConfiguration('stonecutter')
        .get('defaultCondition', '>=26.1');
      const condition = await promptForCondition('Stonecutter condition', defaultCondition);
      if (condition === undefined) return;

      await replaceSelection(selected =>
        `//? if ${condition} {\n${selected}\n//?}`
      );
    }),

    vscode.commands.registerCommand('stonecutter.wrapElse', async () => {
      const condition = await promptForCondition('Else-if condition', '>=1.20.1');
      if (condition === undefined) return;

      await replaceSelection(selected =>
        `//?} else if ${condition} {\n${selected}\n//?}`
      );
    })
  );
}
