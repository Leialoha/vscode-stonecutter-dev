import * as vscode from 'vscode';

/** Replaces the active selection using a transformation of its current text. */
export async function replaceSelection(
  transform: (selectedText: string) => string
): Promise<void> {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return;

  const selection = editor.selection;
  const selectedText = editor.document.getText(selection);
  await editor.edit(edit => edit.replace(selection, transform(selectedText)));
}
