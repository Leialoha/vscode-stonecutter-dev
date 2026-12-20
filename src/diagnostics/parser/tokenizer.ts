import type { ParseError, Token } from './types';

const TOKEN_REGEX =
  /(?:\d+(?:\.\d+)+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?|[A-Za-z_][\w.-]*|&&|\|\||!=|<=|>=|==|[<>=!~^()]|:)/gy;

const OPERATORS = new Set([
  '&&', '||', '!=', '<=', '>=', '==', '<', '>', '=', '!', '~', '^'
]);

export interface TokenizeResult {
  tokens: Token[];
  error?: ParseError;
}

/** Converts a condition into position-aware tokens. */
export function tokenizeCondition(
  source: string,
  offset = 0
): TokenizeResult {
  const tokens: Token[] = [];
  let position = 0;

  while (position < source.length) {
    if (/\s/.test(source[position])) {
      position++;
      continue;
    }

    TOKEN_REGEX.lastIndex = position;
    const match = TOKEN_REGEX.exec(source);

    if (!match) {
      return {
        tokens,
        error: {
          message: `Unexpected character "${source[position]}".`,
          start: offset + position,
          end: offset + position + 1
        }
      };
    }

    const value = match[0];
    const start = offset + position;
    const end = start + value.length;

    if (value === '(') {
      tokens.push({ type: 'left', value, start, end });
    } else if (value === ')') {
      tokens.push({ type: 'right', value, start, end });
    } else if (value === ':') {
      tokens.push({ type: 'colon', value, start, end });
    } else if (OPERATORS.has(value)) {
      tokens.push({ type: 'operator', value, start, end });
    } else {
      tokens.push({ type: 'word', value, start, end });
    }

    position += value.length;
  }

  return { tokens };
}
