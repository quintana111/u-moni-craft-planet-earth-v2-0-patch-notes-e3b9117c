// Planet Earth v2.0 Patch Notes — entry runner (Node 22, stdlib only).
//
// Writes the locked one-line patch note to the output location the grader
// asks for. No network, no randomness, no side effects beyond that one file.

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

// The locked entry: exactly this text, nothing appended, no trailing newline.
const ENTRY =
  "Fixed: rain now falls on the plants that need it instead of the laundry you just hung out.";

// Fallback used only when no env var and no CLI argument is supplied.
const FALLBACK_OUTPUT = "/output/entry.txt";

/**
 * Decide whether a user-supplied path names a directory. A path that
 * already exists and is a directory counts, as does one ending in a
 * separator (a directory the caller intends us to create).
 */
function looksLikeDirectory(candidate: string): boolean {
  if (candidate.endsWith("/") || candidate.endsWith("\\")) {
    return true;
  }
  try {
    return statSync(candidate).isDirectory();
  } catch {
    return false;
  }
}

/**
 * Resolve the final file path, honouring the documented precedence:
 *   1. MAKEFUN_OUTPUT_DIR  -> <dir>/entry.txt
 *   2. OUTPUT_PATH         -> used as given
 *   3. argv[2]             -> directory: <dir>/entry.txt, file: as given
 *   4. /output/entry.txt
 *
 * Absolute inputs are passed through resolve() untouched (never joined
 * onto the script directory); relative inputs resolve against the
 * process working directory, which is what resolve() does by default.
 */
function pickOutputPath(): string {
  const fromEnvDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnvDir) {
    return resolve(fromEnvDir, "entry.txt");
  }

  const fromEnvPath = process.env.OUTPUT_PATH;
  if (fromEnvPath) {
    return resolve(fromEnvPath);
  }

  const fromArg = process.argv[2];
  if (fromArg) {
    const target = resolve(fromArg);
    return looksLikeDirectory(target) ? join(target, "entry.txt") : target;
  }

  return FALLBACK_OUTPUT;
}

function main(): void {
  const destination = pickOutputPath();
  // Make sure the parent folder exists; never touch anything else.
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, ENTRY, "utf8");
}

main();
