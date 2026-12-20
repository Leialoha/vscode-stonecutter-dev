import * as vscode from 'vscode';

const ARGUMENT_PREDICATES = new Set(['is_snapshot']);

interface ExpressionToken {
  value: string;
  index: number;
}

/** Creates virtual && hints between adjacent Stonecutter predicates. */
export function createImplicitAndHints(
  line: number,
  expression: string,
  expressionOffset: number,
): vscode.InlayHint[] {
  const cleanExpression = expression
    .replace(/\*.*?\*/g, (comment) => ' '.repeat(comment.length))
    .replace(/\{\s*$/, (value) => ' '.repeat(value.length));
  const tokenRegex = /&&|\|\||[(){}]|[^\s(){}]+/g;
  const tokens: ExpressionToken[] = [];
  let match: RegExpExecArray | null;

  while (true) {
    match = tokenRegex.exec(cleanExpression);
    if (match == null) break;
    tokens.push({ index: match.index, value: match[0] });
  }

  const argumentIndexes = new Set<number>();
  for (let index = 0; index < tokens.length - 1; index++) {
    if (ARGUMENT_PREDICATES.has(tokens[index].value)) {
      argumentIndexes.add(index + 1);
    }
  }

  const hints: vscode.InlayHint[] = [];
  for (let index = 1; index < tokens.length; index++) {
    const previous = tokens[index - 1];
    const current = tokens[index];

    if (
      previous.value === '&&' ||
      previous.value === '||' ||
      current.value === '&&' ||
      current.value === '||'
    )
      continue;

    if (
      previous.value === '(' ||
      previous.value === '{' ||
      current.value === ')' ||
      current.value === '{' ||
      current.value === '}'
    )
      continue;

    if (argumentIndexes.has(index) || previous.value === '!') continue;
    if (/^[<>=!~^]+$/.test(current.value)) continue;

    const canStartCondition =
      /^[a-zA-Z_][\w.-]*$/.test(current.value) ||
      /^\d/.test(current.value) ||
      ['!', '<', '>', '=', '~', '^', '('].includes(current.value);

    if (!canStartCondition) continue;

    const hint = new vscode.InlayHint(
      new vscode.Position(line, expressionOffset + current.index),
      '&&',
      vscode.InlayHintKind.Type,
    );
    hint.paddingLeft = true;
    hint.paddingRight = true;
    hints.push(hint);
  }

  return hints;
}
