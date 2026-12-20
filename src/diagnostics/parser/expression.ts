import { ConditionParser } from './conditionParser';
import { tokenizeCondition } from './tokenizer';
import type { ParseError } from './types';

/** Validates one condition and returns errors with document-relative offsets. */
export function validateExpression(
  expression: string,
  offset: number
): ParseError[] {
  const result = tokenizeCondition(expression, offset);
  if (result.error) return [result.error];
  return new ConditionParser(result.tokens).parse();
}
