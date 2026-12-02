import { pickThree, type Thing } from '..';

const t = (id: string, kind: Thing['kind'], topics: string[]): Thing => ({
  id,
  kind,
  title: id,
  source: 's',
  url: null,
  minutes: 10,
  topics,
  evidence: 'essay',
  sample: true,
});

const things = [
  t('w1', 'watch', ['sleep']),
  t('w2', 'watch', ['learning']),
  t('r1', 'read', ['learning']),
  t('r2', 'read', ['history']),
  t('l1', 'listen', ['learning']),
  t('l2', 'listen', ['craft']),
];

describe('3 Things', () => {
  it('returns at most one per kind and never more than 3', () => {
    const picks = pickThree(things, ['learning'], '2024-01-05');
    expect(picks).toHaveLength(3);
    expect(new Set(picks.map((p) => p.thing.kind)).size).toBe(3);
  });

  it('reserves one adjacent slot and fills the rest from interests', () => {
    const picks = pickThree(things, ['learning'], '2024-01-05');
    expect(picks.filter((p) => p.matched === null)).toHaveLength(1);
    expect(picks.filter((p) => p.matched === 'learning')).toHaveLength(2);
  });

  it('is stable for a given date', () => {
    expect(pickThree(things, ['learning'], '2024-02-02')).toEqual(
      pickThree(things, ['learning'], '2024-02-02'),
    );
  });
});
