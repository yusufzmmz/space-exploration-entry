// LUMENFALL — entrypoint: hand the game in. One job: write /output.
// Copies game/ and screenshots/ from this repository to the output directory
// and writes dossier.json with buildDossier from vendor/makefun-game.ts.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const name of readdirSync(src).sort()) {
    cpSync(join(src, name), join(dest, name), { recursive: true });
  }
}

function main() {
  mkdirSync(outDir, { recursive: true });
  copyTree(join(repoRoot, 'game'), join(outDir, 'game'));
  const shots = join(repoRoot, 'screenshots');
  if (!existsSync(shots) || readdirSync(shots).filter((n) => !n.startsWith('.')).length === 0) {
    throw new Error('main.ts: screenshots/ holds no images — take 3 or 4 screenshots first');
  }
  copyTree(shots, join(outDir, 'screenshots'));
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  const shotCount = readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.')).length;
  const gameCount = readdirSync(join(outDir, 'game')).length;
  console.log(`LUMENFALL handed in: ${gameCount} top-level game entries, ${shotCount} screenshots, dossier ${dossier.length} bytes.`);
}

main();
