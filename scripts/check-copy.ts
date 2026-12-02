/*
 * Scans user-facing string literals in src/ for copy-rule violations (CLAUDE.md "Copy style",
 * FRAMEWORK §13). Run: pnpm check:copy
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = join(__dirname, '..');
const SRC = join(ROOT, 'src');

const RULES: { name: string; re: RegExp }[] = [
  { name: 'em dash', re: /—/ },
  { name: 'hype word', re: /\b(rewire|rewiring|unlock|unlocks|supercharge|boost|boosts|hack)\b/i },
  { name: 'streak language', re: /\bstreaks?\b/i },
  { name: 'disease word', re: /\b(ADHD|dementia|alzheimer'?s?|depression|anxiety disorder)\b/i },
  { name: 'brain-cell claim', re: /new brain cells|grow (your )?brain/i },
  { name: 'percentage (numbers must come from a study `number` field)', re: /\d+(\.\d+)?\s?%/ },
];

/** Lines carrying this marker are exempt (e.g. a rule that explains what not to say). */
const ALLOW = 'copy-check: allow';

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return name === '__tests__' ? [] : walk(p);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

const STRING = /(['"`])((?:\\.|(?!\1).)*?)\1|>([^<>{}]+)</g;
const problems: string[] = [];

for (const file of walk(SRC)) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    if (line.includes(ALLOW) || /^\s*(import|export \* from|\/\/|\/\*|\*)/.test(line)) return;
    for (const m of line.matchAll(STRING)) {
      const text = m[2] ?? m[3] ?? '';
      if (!/[a-z]/i.test(text)) continue;
      for (const rule of RULES) {
        if (rule.re.test(text))
          problems.push(`${relative(ROOT, file)}:${i + 1}  ${rule.name}: "${text.trim()}"`);
      }
    }
  });
}

if (problems.length) {
  console.error(
    `Copy check failed (${problems.length}):\n` + problems.map((p) => `  ✗ ${p}`).join('\n'),
  );
  process.exit(1);
}
console.log('Copy check: OK');
