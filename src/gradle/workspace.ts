import * as vscode from 'vscode';
import * as fs from 'node:fs';
import * as path from 'node:path';

export function workspaceRoot(): string | undefined {
  return vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
}

export function findStonecutterFile(root: string): string | undefined {
  for (const name of [
    'stonecutter.gradle.kts',
    'stonecutter.gradle'
  ]) {
    const candidate = path.join(root, name);

    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

export function readActiveVersion(file: string): string | undefined {
  const source = fs.readFileSync(file, 'utf8');

  if (file.endsWith('.kts'))
    return source.match(/stonecutter\s+active\s+["']([^"']+)["']/)?.[1];
  return source.match(/stonecutter\.active\s+["']([^"']+)["']/)?.[1];
}