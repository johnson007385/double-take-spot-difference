// Double Take — hand-in program (Node 22+, standard library only).
// Copies game/ and screenshots/ from beside this file into MAKEFUN_OUTPUT_DIR
// (or /output in the grader) and writes dossier.json there using the vendored
// make.fun library, under the competition's caps. If the dossier builder
// refuses the entry, this prints a plain refusal report naming every cap the
// entry appears to break, then exits non-zero.
//
// Local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it:    node serve.ts   then open http://localhost:8080

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps this competition's scorer applies. Only text_max_bytes shapes the
// dossier bytes; the rest make this program refuse exactly what the scorer
// would refuse, so a local run surfaces problems before submission.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryIntoOutput(): void {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  const shots = join(here, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outDir, 'screenshots'), { recursive: true });
}

/** Walk a directory counting entries and file bytes, the way the caps count them. */
function measureTree(root: string): { entries: number; bytes: number; longestPath: number } {
  let entries = 0;
  let bytes = 0;
  let longestPath = 0;
  const stack: string[] = [''];
  while (stack.length > 0) {
    const rel = stack.pop() as string;
    let names: string[];
    try {
      names = readdirSync(rel === '' ? root : join(root, rel));
    } catch {
      continue;
    }
    for (const name of names) {
      const childRel = rel === '' ? name : `${rel}/${name}`;
      entries += 1;
      longestPath = Math.max(longestPath, Buffer.byteLength(childRel));
      const st = statSync(join(root, childRel));
      if (st.isDirectory()) stack.push(childRel);
      else bytes += st.size;
    }
  }
  return { entries, bytes, longestPath };
}

/** Every cap this entry breaks, one readable line each, for the refusal report. */
function collectRefusals(): string[] {
  const problems: string[] = [];
  const gameDir = join(outDir, 'game');
  if (!existsSync(gameDir)) {
    problems.push('game/ is missing (the playable static game lives there, index.html at its root)');
  } else {
    const tree = measureTree(gameDir);
    if (tree.entries > (caps.game_max_files ?? Infinity)) {
      problems.push(`game/ holds ${tree.entries} files and directories (max ${caps.game_max_files})`);
    }
    if (tree.bytes > (caps.game_max_bytes ?? Infinity)) {
      problems.push(`game/ files total ${tree.bytes} bytes (max ${caps.game_max_bytes})`);
    }
    if (tree.longestPath > (caps.game_path_max_bytes ?? Infinity)) {
      problems.push(`a game/ path is ${tree.longestPath} bytes (max ${caps.game_path_max_bytes})`);
    }
    const index = join(gameDir, 'index.html');
    if (!existsSync(index)) problems.push('game/index.html is missing');
    else if (statSync(index).size > 1024 * 1024) problems.push('game/index.html is over 1 MiB');
  }
  const shotsDir = join(outDir, 'screenshots');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort()
    : [];
  if (shots.length === 0) problems.push('screenshots/ holds no image (the first by name is the cover)');
  if (shots.length > (caps.screenshots?.max ?? Infinity)) {
    problems.push(`screenshots/ holds ${shots.length} images (max ${caps.screenshots?.max}): ${shots.join(', ')}`);
  }
  for (const name of shots) {
    const size = statSync(join(shotsDir, name)).size;
    if (size > (caps.screenshots?.max_bytes ?? Infinity)) {
      problems.push(`screenshots/${name} is ${size} bytes (max ${caps.screenshots?.max_bytes})`);
    }
    if (!/\.(png|jpe?g)$/i.test(name)) problems.push(`screenshots/${name} is not a PNG or JPEG name`);
  }
  return problems;
}

copyEntryIntoOutput();
try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Double Take: wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const problems = collectRefusals();
  console.error('Double Take: no dossier.json written — the entry was refused.');
  if (problems.length > 0) {
    console.error(`Refusal report (${problems.length} problem${problems.length === 1 ? '' : 's'} found):`);
    for (const problem of problems) console.error(`  - ${problem}`);
  }
  console.error(`buildDossier said: ${err.message}`);
  process.exitCode = 1;
}
