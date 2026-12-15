// Twin Lanterns hand-in program (Node 22, standard library only).
// Copies game/ and screenshots/ into the output directory (/output, or MAKEFUN_OUTPUT_DIR outside
// the grader) and writes dossier.json there with buildDossier from the kit's vendored library.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate scorer's limits: 4 screenshots of at most 256 KiB, a 160 KiB source text, and game/ within
// 993 entries, 48 MiB and 1000-byte paths.
const GATE_CAPS: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyEntryFiles(): void {
  mkdirSync(outputDir, { recursive: true });
  // A rerun into the same directory must not keep files that were deleted from the repo since, or the
  // dossier would describe a game that no longer exists. Only our own two subtrees are replaced.
  for (const sub of ['game', 'screenshots']) rmSync(join(outputDir, sub), { recursive: true, force: true });
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outputDir, 'screenshots'), { recursive: true });
}

function writeDossier(): boolean {
  try {
    const bytes = buildDossier(outputDir, GATE_CAPS);
    writeFileSync(join(outputDir, 'dossier.json'), bytes);
    console.log(`main.ts: wrote dossier.json (${bytes.length.toLocaleString('en-US')} bytes) to ${outputDir}`);
    return true;
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: buildDossier refused the entry: ${err.message}`);
    return false;
  }
}

/** Reads width x height from a PNG IHDR or a JPEG SOFn marker; null when the file is neither. */
function imageSize(buf: Buffer): { kind: string; w: number; h: number } | null {
  if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) return { kind: 'PNG', w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < buf.length;) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1]!;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { kind: 'JPEG', h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}

/** The gate's screenshot rules, checked up front so a bad shot is named before buildDossier runs. */
function screenshotProblems(): string[] {
  const dir = join(outputDir, 'screenshots');
  const names = readdirSync(dir).filter((n) => !n.startsWith('.')).sort();
  const problems: string[] = [];
  if (names.length < 3 || names.length > 4) problems.push(`screenshots/ holds ${names.length} images (the gate wants 3 or 4)`);
  for (const name of names) {
    const buf = readFileSync(join(dir, name));
    const size = imageSize(buf);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) problems.push(`${name}: name must be letters, digits and . _ -`);
    if (buf.length > GATE_CAPS.screenshots!.max_bytes!) problems.push(`${name}: ${buf.length} bytes (max ${GATE_CAPS.screenshots!.max_bytes})`);
    if (!size) { problems.push(`${name}: not a PNG or JPEG`); continue; }
    const long = Math.max(size.w, size.h), short = Math.min(size.w, size.h);
    if (long > 1280 || short < 480) problems.push(`${name}: ${size.w}x${size.h} (long side <= 1280, short side >= 480)`);
  }
  if (problems.length === 0) console.log(`main.ts: ${names.length} screenshots ok, cover ${names[0]}`);
  return problems;
}

copyEntryFiles();
const shotIssues = screenshotProblems();
if (shotIssues.length > 0) {
  console.error(['main.ts: screenshots would fail the gate:', ...shotIssues.map((p) => `  ${p}`)].join('\n'));
  process.exitCode = 1;
} else if (!writeDossier()) process.exitCode = 1;
