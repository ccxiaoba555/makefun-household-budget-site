// Hand-in program for The Monthly Hearth (Node 22, standard library only).
// The site itself is plain static files under app/ — one index.html shell,
// a stylesheet, and small ES modules, with no build step and no network
// requests. This program gathers the entry: it mirrors app/ and
// screenshots/ into the hand-in folder and writes dossier.json there,
// using the vendored make.fun library so the scorer can rebuild the same
// dossier byte for byte. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output, e.g. MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// Where this file lives, and where the finished entry goes.
const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const handInDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the competition's scorer: the dossier text stays under
// 160 KiB; at most 4 screenshots, each at most 256 KiB; app/ at most
// 993 files and directories and 16 MiB in all.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function mirrorFolder(sourceName) {
  const source = join(repoRoot, sourceName);
  const target = join(handInDir, sourceName);
  if (!existsSync(source)) return;
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

function handIn() {
  mkdirSync(handInDir, { recursive: true });
  mirrorFolder('app');
  mirrorFolder('screenshots');

  const dossier = buildDossier(handInDir, DOSSIER_LIMITS);
  writeFileSync(join(handInDir, 'dossier.json'), dossier);
}

handIn();
