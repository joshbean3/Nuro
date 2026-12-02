import raw from '../../data/studies.json';

import { isAnimalStudy, libraryShape, type Study } from './schema';

const library = libraryShape.parse(raw);

const byId = new Map<string, Study>(library.studies.map((s) => [s.id, s]));

export function getStudy(id: string): Study | undefined {
  return byId.get(id);
}

export function allStudies(): readonly Study[] {
  return library.studies;
}

export type BadgeResolution =
  | { kind: 'ok'; study: Study; label: string; animal: boolean }
  | { kind: 'unverified'; study: Study; label: string; animal: boolean }
  | { kind: 'unknown'; id: string };

/** Short badge text, e.g. "RCT · 2011". Numbers never come from here, only from `number`. */
export function badgeLabel(s: Study): string {
  const type = s.type.length > 22 ? s.type.split(/[,(;/]/)[0]!.trim() : s.type;
  return `${type} · ${s.year}`;
}

/** Historical sources are cited for origin, not as evidence, so they are not called studies. */
export function badgePrefix(s: Study): string {
  return s.grade === 'H' ? 'SOURCE' : 'STUDY';
}

export function resolveBadge(
  id: string,
  lookup: (id: string) => Study | undefined = getStudy,
): BadgeResolution {
  const study = lookup(id);
  if (!study) return { kind: 'unknown', id };
  const base = { study, label: badgeLabel(study), animal: isAnimalStudy(study) };
  return study.verify ? { kind: 'unverified', ...base } : { kind: 'ok', ...base };
}

/**
 * Production builds refuse to render a claim that isn't in the library or isn't verified.
 * Dev builds render it with a red UNVERIFIED marker instead, so the screen can still be built.
 */
export function assertShippable(res: BadgeResolution, isDev: boolean): void {
  if (isDev) return;
  if (res.kind === 'unknown') throw new Error(`StudyBadge: unknown study id "${res.id}"`);
  if (res.kind === 'unverified')
    throw new Error(`StudyBadge: study ${res.study.id} is verify:true`);
}
