import * as assert from 'assert';
import * as vscode from 'vscode';
import { validateExpression } from '../diagnostics/parser/expression';

suite('Stonecutter Dev', () => {
  test('extension can be activated', async () => {
    const extension = vscode.extensions.getExtension('leialoha.stonecutter-dev');
    assert.ok(extension);
    await extension.activate();
  });

  test('accepts adjacent predicates as implicit AND', () => {
    assert.deepStrictEqual(validateExpression('>=1.21 <26.1 fabric', 0), []);
    assert.deepStrictEqual(validateExpression('fabric neoforge', 0), []);
  });

  test('accepts view-qualified version predicates', () => {
    assert.deepStrictEqual(
      validateExpression('minecraft_version: >=1.21', 0),
      []
    );
  });

  test('reports unexpected condition characters', () => {
    const errors = validateExpression('fabric @ neoforge', 4);
    assert.strictEqual(errors.length, 1);
    assert.strictEqual(errors[0].start, 11);
  });
});
