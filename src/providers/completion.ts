import * as vscode from 'vscode';
import { STONECUTTER_LANGUAGES } from '../shared/languages';

export function registerCompletionProvider(
  context: vscode.ExtensionContext
): void {
  const provider = vscode.languages.registerCompletionItemProvider(
    STONECUTTER_LANGUAGES.map(language => ({ language })),
    {
      provideCompletionItems(document, position) {
        const line = document.lineAt(position.line).text;
        const before = line.slice(0, position.character);

        const entries: vscode.CompletionItem[] = [];

        const add = (
          label: string,
          insert: string,
          detail: string
        ) => {
          const item = new vscode.CompletionItem(
            label,
            vscode.CompletionItemKind.Snippet
          );

          item.insertText = new vscode.SnippetString(insert);
          item.detail = detail;

          item.range = new vscode.Range(
            position.line,
            Math.max(0, before.lastIndexOf(' ') + 1),
            position.line,
            position.character
          );

          entries.push(item);
        };

        if (/\/\/\?\s*(?:i|il|ic|is)?$/.test(before)) {
          add(
            'if',
            'if ${1:condition} {\n\t$0\n//?}',
            'Conditional block'
          );

          add(
            'else',
            '} else ${1:condition} {\n\t$0\n//?}',
            'Else branch'
          );
        }

        if (/\/\/\$\s*(?:s|sl|sc|ss)?$/.test(before)) {
          add(
            'comment',
            '$ ${1:comment}',
            'Stonecutter comment directive'
          );

          add(
            'comment block',
            '$ ${1:comment} {\n\t$0\n//$',
            'Stonecutter comment block'
          );
        }

        if (/\/\/~\s*(?:r|rl|rc|rs|rn)?$/.test(before)) {
          add(
            'replacement',
            "~ if ${1:condition} '${2:old}' -> '${3:new}'",
            'Local replacement'
          );

          add(
            'replacement block',
            "~ if ${1:condition} '${2:old}' -> '${3:new}' {\n\t$0\n//~}",
            'Local replacement block'
          );
        }

        return entries;
      }
    },
    ' '
  );

  context.subscriptions.push(provider);
}