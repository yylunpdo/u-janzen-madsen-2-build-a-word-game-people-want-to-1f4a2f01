// BACKWORDS: the hand-in program (Node 22, standard library only). The game is this
// directory's game/ folder — plain static files a desktop browser loads offline — and
// this program copies game/ and screenshots/ beside it to /output and writes
// /output/dossier.json, the summary the judge reads, with the vendored make.fun library.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// /output is a mount point in the grader: never remove it, only fill it. A repeat run
// into the same output directory first clears what an earlier run left behind, so a
// screenshot or game file removed since then cannot linger and break the dossier.
mkdirSync(out, { recursive: true });
for (const stale of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(out, stale), { recursive: true, force: true });
}
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The gate's own caps for this bounty (competition.yaml): game/ at most 993 files and
// directories and 48 MiB, index.html at most 1 MiB, 3–4 screenshots at most 256 KiB each,
// dossier.json at most 1.5 MiB. buildDossier refuses anything over them, so a local run
// (above) is where a refusal is read, before the entry is submitted.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  const dossierText = new TextDecoder().decode(dossier);
  writeFileSync(join(out, 'dossier.json'), dossierText);
  console.log(`BACKWORDS handed in: ${JSON.parse(dossierText).images?.length ?? 0} screenshots, dossier ${dossierText.length} bytes`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out));
  console.error(`(buildDossier stopped at: ${err.message})`);
  process.exitCode = 1;
}

/**
 * Every refusal buildDossier would make of the handed-in directory, one line each, so a
 * local run names what is wrong instead of only the first refusal it met.
 */
function refusalReport(dir: string): string {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  const shotsDir = join(dir, 'screenshots');
  let entries = 0;
  let bytes = 0;
  const walk = (path: string): void => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      entries += 1;
      const full = join(path, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) bytes += lstatSync(full).size;
      else found.push(`dossier: game/${entry.name} is a symbolic link or special file`);
    }
  };
  try {
    walk(gameDir);
  } catch {
    found.push('dossier: game/ is missing or not a directory');
  }
  if (entries > 993) found.push(`dossier cap: game/ has ${entries} files and directories (max 993)`);
  if (bytes > 50331648) found.push(`dossier cap: game/ files come to ${bytes} bytes (max 48 MiB)`);
  const indexPath = join(gameDir, 'index.html');
  if (!existsSync(indexPath)) found.push('dossier: game/index.html is missing');
  else if (lstatSync(indexPath).size > 1048576) found.push('dossier cap: game/index.html is over 1 MiB');
  try {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();
    if (shots.length < 3) found.push(`dossier: screenshots/ holds ${shots.length} images (need 3–4)`);
    if (shots.length > 4) found.push(`dossier cap: screenshots/ has ${shots.length} files (max 4)`);
    for (const name of shots) {
      const size = lstatSync(join(shotsDir, name)).size;
      if (size > 262144) found.push(`dossier cap: screenshots/${name} is ${size} bytes (max 256 KiB)`);
      const head = readFileSync(join(shotsDir, name)).subarray(0, 8);
      const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      if (!head.equals(png) && !(head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff)) {
        found.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG`);
      }
    }
  } catch {
    found.push('dossier: screenshots/ is missing or not a directory');
  }
  if (found.length === 0) return 'main.ts: no dossier.json written, and no refusal found by the local check';
  return [`main.ts: no dossier.json written: buildDossier refuses this entry (${found.length} ${found.length === 1 ? 'reason' : 'reasons'}):`, ...found.map((line) => `  ${line}`)].join('\n');
}
