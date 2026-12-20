import * as vscode from 'vscode';
import { validateExpression } from './parser/expression';
import type { ParseError } from './parser/types';

interface ConditionalBlock {
  line: number;
  hasElse: boolean;
}

function stripStonecutterComments(expression: string): string {
  return expression.replace(/\*.*?\*/g, comment => ' '.repeat(comment.length));
}

function addDiagnostic(
  document: vscode.TextDocument,
  diagnostics: vscode.Diagnostic[],
  line: number,
  error: ParseError
): void {
  const lineLength = document.lineAt(line).text.length;
  const start = Math.min(error.start, lineLength);
  const end = Math.min(Math.max(error.end, start + 1), lineLength);
  const diagnostic = new vscode.Diagnostic(
    new vscode.Range(line, start, line, end),
    error.message,
    vscode.DiagnosticSeverity.Error
  );

  diagnostic.source = 'Stonecutter';
  diagnostics.push(diagnostic);
}

function validateBranchCondition(
  document: vscode.TextDocument,
  diagnostics: vscode.Diagnostic[],
  line: number,
  condition: string,
  offset: number,
  keyword: string,
  indent: number
): void {
  if (!condition) {
    addDiagnostic(document, diagnostics, line, {
      message: `Expected a condition after "${keyword}".`,
      start: indent,
      end: document.lineAt(line).text.length
    });
    return;
  }

  const cleanCondition = stripStonecutterComments(condition);
  for (const error of validateExpression(cleanCondition, offset)) {
    addDiagnostic(document, diagnostics, line, error);
  }
}

/** Validates conditional directive structure and its expressions. */
export function validateConditionalBlocks(
  document: vscode.TextDocument
): vscode.Diagnostic[] {
  const diagnostics: vscode.Diagnostic[] = [];
  const stack: ConditionalBlock[] = [];

  for (let line = 0; line < document.lineCount; line++) {
    const text = document.lineAt(line).text;
    const directive = text.match(
      /^(\s*)(?:\*\/)?\/\/\?(\}?)\s*(else\s+if|if|elif|else)\b(.*)$/
    );
    const closing = text.match(/^(\s*)(?:\*\/)?\/\/\?\}\s*$/);

    if (closing && !directive) {
      if (!stack.length) {
        addDiagnostic(document, diagnostics, line, {
          message: 'Unexpected conditional closing directive.',
          start: closing[1].length,
          end: text.length
        });
      } else {
        stack.pop();
      }
      continue;
    }

    if (!directive) continue;

    const indent = directive[1].length;
    const closesPrevious = directive[2] === '}';
    const keyword = directive[3].replace(/\s+/g, ' ');
    const expressionText = directive[4];
    const expression = expressionText.trim();
    const expressionOffset = text.indexOf(expressionText) + expressionText.indexOf(expression);
    const cleanExpression = stripStonecutterComments(expression);
    const opensBlock = /\{\s*$/.test(cleanExpression);
    const condition = cleanExpression.replace(/\{\s*$/, '').trim();

    let current = stack[stack.length - 1];

    if (closesPrevious) {
      if (!current) {
        addDiagnostic(document, diagnostics, line, {
          message: 'Cannot close a conditional branch that was not opened.',
          start: indent,
          end: text.length
        });
      } else {
        stack.pop();
        current = stack[stack.length - 1];
      }
    }

    if (keyword === 'if') {
      validateBranchCondition(
        document, diagnostics, line, condition, expressionOffset, 'if', indent
      );

      if (opensBlock) stack.push({ line, hasElse: false });
      continue;
    }

    if (keyword === 'elif' || keyword === 'else if') {
      if (current?.hasElse) {
        addDiagnostic(document, diagnostics, line, {
          message: 'Cannot add a branch after else.',
          start: indent,
          end: text.length
        });
      }

      validateBranchCondition(
        document, diagnostics, line, condition, expressionOffset, keyword, indent
      );

      if (opensBlock) {
        stack.push({ line, hasElse: current?.hasElse ?? false });
      }
      continue;
    }

    if (keyword === 'else') {
      if (current?.hasElse) {
        addDiagnostic(document, diagnostics, line, {
          message: 'An else branch already exists.',
          start: indent,
          end: text.length
        });
      }

      if (condition) {
        addDiagnostic(document, diagnostics, line, {
          message: 'An else branch cannot have a condition.',
          start: expressionOffset,
          end: text.length
        });
      }

      if (current) current.hasElse = true;
      if (opensBlock) stack.push({ line, hasElse: true });
    }
  }

  for (const block of stack) {
    addDiagnostic(document, diagnostics, block.line, {
      message: 'Conditional block is missing //?}.',
      start: 0,
      end: document.lineAt(block.line).text.length
    });
  }

  return diagnostics;
}
