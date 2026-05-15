#!/usr/bin/env node
/**
 * Copy non-TypeScript assets from src/ into build/ after tsc.
 * Currently: markdown resource docs.
 */

import { cpSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SRC = join(ROOT, 'src');
const BUILD = join(ROOT, 'build');

/**
 * Recursively find files matching an extension under a root directory.
 */
function findFilesByExt(root, ext) {
  const results = [];
  const stack = [root];
  while (stack.length > 0) {
    const dir = stack.pop();
    const entries = readdirSync(dir);
    for (const entry of entries) {
      const full = join(dir, entry);
      const s = statSync(full);
      if (s.isDirectory()) {
        stack.push(full);
      } else if (entry.endsWith(ext)) {
        results.push(full);
      }
    }
  }
  return results;
}

function copyAsset(srcPath) {
  const relative = srcPath.slice(SRC.length + 1);
  const destPath = join(BUILD, relative);
  mkdirSync(dirname(destPath), { recursive: true });
  cpSync(srcPath, destPath);
  return relative;
}

const mdFiles = findFilesByExt(SRC, '.md');
for (const f of mdFiles) {
  const rel = copyAsset(f);
  console.error(`[copy-assets] ${rel}`);
}

console.error(`[copy-assets] Copied ${mdFiles.length} markdown file(s) to build/`);
