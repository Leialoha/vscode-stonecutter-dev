import { spawn } from 'node:child_process';
import * as path from 'node:path';
import * as vscode from 'vscode';

import { workspaceRoot } from './workspace';

let output: vscode.OutputChannel | undefined;

/** Initializes the shared output channel used by background Gradle processes. */
export function initializeGradleRunner(context: vscode.ExtensionContext): void {
  output = vscode.window.createOutputChannel('Stonecutter');
  context.subscriptions.push(output);
}

/** Resolves the configured Gradle executable. */
function getGradleExecutable(root: string): string {
  const config = vscode.workspace.getConfiguration('stonecutter');
  const defaultWrapper = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
  const wrapper = config.get<string>('gradleWrapper')?.trim() || defaultWrapper;

  return path.isAbsolute(wrapper) ? wrapper : path.resolve(root, wrapper);
}

/** Normalizes task names so callers don't need to include shell quotes. */
function normalizeTask(task: string): string {
  return task.trim().replace(/^(['"])(.*)\1$/, '$2');
}

/** Runs a Gradle task in the foreground or background, according to configuration. */
export async function runGradleTask(task: string): Promise<void> {
  const root = workspaceRoot();
  if (!root) return;

  const normalizedTask = normalizeTask(task);
  const executable = getGradleExecutable(root);

  const config = vscode.workspace.getConfiguration('stonecutter');
  const mode = config.get<'background' | 'foreground'>('executionMode', 'background');

  const workspaceFolder =
    vscode.workspace.getWorkspaceFolder(vscode.Uri.file(root)) ??
    vscode.workspace.workspaceFolders?.[0];

  if (!workspaceFolder) {
    vscode.window.showErrorMessage('No workspace folder is open.');
    return;
  }

  vscode.window.setStatusBarMessage(`Stonecutter: Running ${normalizedTask}…`);

  if (mode === 'foreground') {
    await runForeground(executable, normalizedTask, root, workspaceFolder);
  } else {
    runBackground(executable, normalizedTask, root);
  }
}

/** Runs Gradle as a VS Code task in the integrated terminal. */
async function runForeground(
  executable: string,
  taskName: string,
  root: string,
  workspaceFolder: vscode.WorkspaceFolder,
): Promise<void> {
  const execution = new vscode.ShellExecution(executable, [taskName], { cwd: root });

  const task = new vscode.Task(
    { type: 'stonecutter' },
    workspaceFolder,
    `Stonecutter: ${taskName}`,
    'Stonecutter',
    execution,
  );

  task.presentationOptions = {
    clear: true,
    close: true,
    panel: vscode.TaskPanelKind.Dedicated,
    reveal: vscode.TaskRevealKind.Always,
  };

  try {
    await vscode.tasks.executeTask(task);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    vscode.window.showErrorMessage(`Failed to execute Stonecutter task: ${message}`);
  }
}

/** Runs Gradle as a background process without opening a terminal. */
function runBackground(executable: string, taskName: string, root: string): void {
  const channel = output;

  if (!channel) {
    vscode.window.showErrorMessage('Stonecutter background runner has not been initialized.');
    return;
  }

  channel.appendLine(`\n[${new Date().toLocaleTimeString()}] $ "${executable}" "${taskName}"`);

  // Windows batch files require shell execution.
  const child =
    process.platform === 'win32'
      ? spawn(`"${executable}" "${taskName.replace(/"/g, '""')}"`, [], {
          cwd: root,
          shell: true,
          stdio: ['ignore', 'pipe', 'pipe'],
          windowsHide: true,
        })
      : spawn(executable, [taskName], {
          cwd: root,
          stdio: ['ignore', 'pipe', 'pipe'],
          windowsHide: true,
        });

  child.stdout?.on('data', (data: Buffer | string) => {
    channel.append(data.toString());
  });

  child.stderr?.on('data', (data: Buffer | string) => {
    channel.append(data.toString());
  });

  child.on('error', (error) => {
    channel.appendLine(`\nFailed to start '${taskName}': ${error.message}`);
    channel.show(true);

    vscode.window.showErrorMessage(`Stonecutter task failed to start: ${error.message}`);
  });

  child.on('close', (code, signal) => {
    const success = code === 0;

    const result = success
      ? 'completed successfully'
      : `failed (exit code ${code ?? signal ?? 'unknown'})`;

    channel.appendLine(`\n[${new Date().toLocaleTimeString()}] ${taskName}: ${result}\n`);

    channel.show(true);

    if (success) {
      vscode.window.setStatusBarMessage(`Stonecutter: ${taskName} completed`, 4000);
    } else {
      vscode.window.showErrorMessage(`Stonecutter task ${result}: ${taskName}`);
    }
  });
}
