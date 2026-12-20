
import * as fs from 'node:fs';
import * as path from 'node:path';

const buildFiles = [
  'build.gradle',
  'build.gradle.kts',
  'stonecutter.gradle',
  'stonecutter.gradle.kts'
];

export function resolveViewVersion(
  root: string,
  viewId: string
): string | undefined {
  for (const filename of buildFiles) {
    const file = path.join(root, filename);

    if (!fs.existsSync(file)) continue;

    const source = fs.readFileSync(file, 'utf8');

    const escaped = viewId.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    const patterns = [
      // constants["minecraft_version"] = "1.21.4"
      new RegExp(
        `constants\\s*\\[\\s*["']${escaped}["']\\s*\\]\\s*=\\s*["']([^"']+)["']`
      ),

      // minecraft_version = "1.21.4"
      new RegExp(
        `\\b${escaped}\\s*=\\s*["']([^"']+)["']`
      ),

      // put("minecraft_version", "1.21.4")
      new RegExp(
        `put\\(\\s*["']${escaped}["']\\s*,\\s*["']([^"']+)["']`
      )
    ];

    for (const pattern of patterns) {
      const match = source.match(pattern);

      if (match) return match[1];
    }
  }

  return undefined;
}
