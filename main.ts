// Entry program for the "Make a Doppio poster, post it on X" bounty on make.fun.
//
// The scored work lives on X: a public post carrying the poster. This
// repository only has to hand the grader a pointer to that post, and
// POST.json is the pointer. So the whole job here is a single copy —
// take POST.json from the bot directory and place it in the output
// directory, creating that directory first if it does not exist yet.
// If the copy cannot be done, fail loudly with exit code 1.
//
// The two locations come from the MAKEFUN_BOT_DIR and
// MAKEFUN_OUTPUT_DIR environment variables; in the grader they
// default to /bot and /output. To run it by hand from the repo root:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const destDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const destFile = join(destDir, 'POST.json');

mkdirSync(destDir, { recursive: true });

try {
  copyFileSync(join(sourceDir, 'POST.json'), destFile);
} catch (error) {
  console.error(`could not copy POST.json from ${sourceDir} to ${destDir}: ${(error as Error).message}`);
  process.exit(1);
}

// Read the copy back and check it really is a pointer to a post:
// valid JSON holding a non-empty "url" string. A garbled copy is
// worse than no copy, so fail here rather than hand it on.
let post: { url?: unknown };
try {
  post = JSON.parse(readFileSync(destFile, 'utf8'));
} catch (error) {
  console.error(`copied POST.json is not valid JSON: ${(error as Error).message}`);
  process.exit(1);
}
if (typeof post.url !== 'string' || post.url.length === 0) {
  console.error('copied POST.json has no usable "url" field');
  process.exit(1);
}

console.log(`POST.json copied to ${destFile} (url: ${post.url})`);
