import { isAnimalStudy } from '../schema';
import {
  allStudies,
  assertShippable,
  badgeLabel,
  badgePrefix,
  getStudy,
  resolveBadge,
} from '../studies';

describe('study library', () => {
  it('loads and validates every study', () => {
    expect(allStudies().length).toBeGreaterThan(100);
    expect(getStudy('NP04')?.year).toBe(2004);
  });

  it('tags animal studies, including mixed human/animal work', () => {
    expect(isAnimalStudy(getStudy('NP01')!)).toBe(true); // rabbit
    expect(isAnimalStudy(getStudy('NP27')!)).toBe(true); // rats
    expect(isAnimalStudy(getStudy('NP04')!)).toBe(false); // human MRI
  });

  it('labels badges with type and year only, shortening long types', () => {
    expect(badgeLabel(getStudy('FA01')!)).toBe('RCT · 2011');
    expect(badgeLabel(getStudy('HB02')!)).toBe('Systematic review · 2024');
  });

  it('calls historical sources sources, not studies', () => {
    expect(badgePrefix(getStudy('NP00')!)).toBe('SOURCE');
    expect(badgePrefix(getStudy('NP04')!)).toBe('STUDY');
  });
});

describe('badge enforcement', () => {
  it('resolves verified, unverified and unknown ids', () => {
    expect(resolveBadge('NP04').kind).toBe('ok');
    expect(resolveBadge('NP27').kind).toBe('unverified');
    expect(resolveBadge('ZZ99').kind).toBe('unknown');
  });

  it('throws in production for unknown or unverified studies', () => {
    expect(() => assertShippable(resolveBadge('ZZ99'), false)).toThrow(/unknown/);
    expect(() => assertShippable(resolveBadge('NP27'), false)).toThrow(/verify/);
    expect(() => assertShippable(resolveBadge('NP04'), false)).not.toThrow();
  });

  it('never throws in dev builds', () => {
    expect(() => assertShippable(resolveBadge('ZZ99'), true)).not.toThrow();
  });
});
