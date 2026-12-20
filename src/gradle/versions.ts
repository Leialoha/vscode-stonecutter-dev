import * as fs from 'node:fs';
import * as path from 'node:path';

export function parseVersions(root: string): string[] {
  const values = new Set<string>();

  const settingsCandidates = [
    'settings.gradle.kts',
    'settings.gradle'
  ];

  for (const name of settingsCandidates) {
    const file = path.join(root, name);

    if (!fs.existsSync(file)) continue;

    const source = fs.readFileSync(file, 'utf8');

    const matches = source.matchAll(
      /(?:versions|stonecutterVersions)\s*(?:\(\s*(?:listOf\s*\()?|=\s*listOf\s*\()([\s\S]*?)(?:\)\s*\)?)/g
    );

    for (const match of matches) {
      for (const version of match[1].matchAll(/["']([^"']+)["']/g)) {
        values.add(version[1]);
      }
    }
  }

  const versionsDir = path.join(root, 'versions');

  if (
    fs.existsSync(versionsDir) &&
    fs.statSync(versionsDir).isDirectory()
  ) {
    for (const entry of fs.readdirSync(versionsDir, {
      withFileTypes: true
    })) {
      if (entry.isDirectory()) {
        values.add(entry.name);
      }
    }
  }

  return [...values].sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
    );
}