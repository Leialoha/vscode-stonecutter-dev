import * as vscode from 'vscode';
import { registerConditionalCommands } from './conditional';
import { registerReplacementCommands } from './replacement';
import { registerTaskCommands } from './tasks';
import { registerVersionCommands } from './version';
import { registerRefreshCommand } from './refresh';

/** Registers every command exposed by the extension. */
export function registerCommands(
  context: vscode.ExtensionContext,
  refreshers: readonly (() => void)[]
): void {
  registerConditionalCommands(context);
  registerReplacementCommands(context);
  registerTaskCommands(context);
  registerVersionCommands(context);
  registerRefreshCommand(context, refreshers);
}
