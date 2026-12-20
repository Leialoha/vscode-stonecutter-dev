import type { ParseError, Token } from './types';

/** Recursive-descent parser for Stonecutter condition expressions. */
export class ConditionParser {
  private position = 0;

  constructor(private readonly tokens: Token[]) {}

  parse(): ParseError[] {
    const errors: ParseError[] = [];

    if (!this.tokens.length) {
      return [{ message: 'Expected a condition.', start: 0, end: 0 }];
    }

    this.parseOr(errors);

    if (this.peek()) {
      this.addError(errors, 'Unexpected token in condition.');
    }

    return errors;
  }

  private peek(): Token | undefined {
    return this.tokens[this.position];
  }

  private peekNext(): Token | undefined {
    return this.tokens[this.position + 1];
  }

  private consume(): Token | undefined {
    return this.tokens[this.position++];
  }

  private isOperator(value: string): boolean {
    const token = this.peek();
    return token?.type === 'operator' && token.value === value;
  }

  private addError(
    errors: ParseError[],
    message: string,
    token?: Token
  ): void {
    const current = token ?? this.peek() ?? this.tokens.at(-1);
    errors.push({
      message,
      start: current?.start ?? 0,
      end: current?.end ?? current?.start ?? 0
    });
  }

  // OR has the lowest precedence.
  private parseOr(errors: ParseError[]): void {
    this.parseAnd(errors);

    while (this.isOperator('||')) {
      this.consume();
      this.parseAnd(errors);
    }
  }

  // AND also accepts adjacent predicates as implicit conjunctions.
  private parseAnd(errors: ParseError[]): void {
    this.parseUnary(errors);

    while (true) {
      if (this.isOperator('&&')) {
        this.consume();
        this.parseUnary(errors);
        continue;
      }

      if (this.isPredicateStart()) {
        this.parseUnary(errors);
        continue;
      }

      break;
    }
  }

  private parseUnary(errors: ParseError[]): void {
    if (this.isOperator('!')) {
      this.consume();
      this.parseUnary(errors);
      return;
    }

    if (this.peek()?.type === 'left') {
      const opening = this.consume()!;
      this.parseOr(errors);

      if (this.peek()?.type !== 'right') {
        this.addError(errors, 'Missing closing parenthesis.', opening);
      } else {
        this.consume();
      }
      return;
    }

    this.parsePredicate(errors);
  }

  private isPredicateStart(): boolean {
    const token = this.peek();
    if (!token) return false;

    if (token.type === 'word' || token.type === 'left') return true;

    return token.type === 'operator' && [
      '=', '==', '!=', '<', '>', '<=', '>=', '~', '^', '!'
    ].includes(token.value);
  }

  private parsePredicate(errors: ParseError[]): void {
    const current = this.peek();

    if (!current) {
      this.addError(errors, 'Expected a condition.');
      return;
    }

    // View ID predicate: minecraft_version: >=1.21
    if (current.type === 'word' && this.peekNext()?.type === 'colon') {
      this.consume();
      this.consume();

      const operator = this.peek();
      if (!operator) {
        this.addError(errors, 'Expected a version condition after view ID.');
        return;
      }

      if (
        operator.type !== 'operator' ||
        !['=', '==', '!=', '<', '>', '<=', '>=', '~', '^'].includes(operator.value)
      ) {
        this.addError(errors, 'Expected a comparison operator after view ID.', operator);
        return;
      }

      this.consume();
      const version = this.peek();
      if (!version || version.type !== 'word') {
        this.addError(errors, 'Expected a version after the comparison operator.', version);
        return;
      }

      this.consume();
      return;
    }

    let comparison: string | undefined;
    if (
      current.type === 'operator' &&
      ['=', '==', '!=', '<', '>', '<=', '>=', '~', '^'].includes(current.value)
    ) {
      comparison = this.consume()?.value;
    }

    const value = this.peek();
    if (!value || value.type !== 'word') {
      this.addError(errors, 'Expected a version, constant, or identifier.', value);
      return;
    }

    this.consume();

    if (comparison && !/^\d/.test(value.value)) {
      this.addError(errors, 'Expected a version after the comparison operator.', value);
    }
  }
}
