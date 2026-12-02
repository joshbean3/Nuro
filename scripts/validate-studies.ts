/* Validates data/studies.json against the schema and project rules. Run: pnpm validate:studies */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { ONBOARDING_SLUGS } from '../src/features/onboarding/slugs';
import { libraryShape } from '../src/science/schema';

const file = join(__dirname, '..', 'data', 'studies.json');
const parsed = libraryShape.safeParse(JSON.parse(readFileSync(file, 'utf8')));
const errors: string[] = [];

if (!parsed.success) {
  for (const issue of parsed.error.issues)
    errors.push(`schema: ${issue.path.join('.')}: ${issue.message}`);
} else {
  const seen = new Set<string>();
  const slugs = new Set<string>(ONBOARDING_SLUGS);
  for (const s of parsed.data.studies) {
    if (seen.has(s.id)) errors.push(`${s.id}: duplicate id`);
    seen.add(s.id);
    for (const use of s.usedIn ?? []) {
      if (/^onboarding:\d/.test(use))
        errors.push(`${s.id}: usedIn "${use}" uses a screen number; use a slug`);
      if (use.startsWith('onboarding:') && !slugs.has(use.slice('onboarding:'.length)))
        errors.push(`${s.id}: usedIn "${use}" is not a known onboarding slug`);
    }
  }
  const verify = parsed.data.studies.filter((s) => s.verify).map((s) => s.id);
  console.log(
    `studies.json: ${parsed.data.studies.length} studies; verify pending: ${verify.join(', ') || 'none'}`,
  );
}

if (errors.length) {
  console.error(errors.map((e) => `  ✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log('studies.json: OK');
