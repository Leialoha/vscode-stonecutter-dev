import * as vscode from 'vscode';

export function promptForCondition(
  prompt: string,
  defaultValue: string
): Thenable<string | undefined> {
  return vscode.window.showInputBox({ prompt, value: defaultValue });
}
