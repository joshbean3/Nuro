import { todaysQueue } from '@/domain/review';
import { fixedClock } from '@/domain/time';

import { setDbForTests } from '../db';
import { cardsRepo, savedRepo } from '../learning';
import { thingsRepo } from '../things';
import { openTestDb } from '../testDb';

beforeEach(() => setDbForTests(openTestDb()));

const clock = fixedClock('2024-01-10T15:00:00Z', 'UTC');
const thing = { id: 's-r1', title: 'How to Do Great Work', topics: ['craft'] };

describe('save with why', () => {
  it('stores the saved item and creates a review card in the user words', () => {
    savedRepo.save(thing, '  Curiosity compounds.  ', clock);
    expect(savedRepo.all()[0]).toMatchObject({ title: thing.title, why: 'Curiosity compounds.' });
    expect(savedRepo.firstSaveOn()).toBe('2024-01-10');
    const [card] = cardsRepo.all();
    expect(card).toMatchObject({ answer: 'Curiosity compounds.', topic: 'craft' });
  });
});

describe('review', () => {
  it('grades a card, logs it, and removes it from today', () => {
    savedRepo.save(thing, 'Curiosity compounds.', clock);
    const [card] = todaysQueue(cardsRepo.all(), clock.now(), cardsRepo.doneToday('2024-01-10'));
    cardsRepo.grade(card!, 'good', clock);
    expect(cardsRepo.doneToday('2024-01-10')).toEqual({ news: 1, reviews: 0 });
    expect(todaysQueue(cardsRepo.all(), clock.now(), cardsRepo.doneToday('2024-01-10'))).toHaveLength(0);
  });
});

describe('3 Things', () => {
  it('marks items done per day', () => {
    thingsRepo.markDone('s-r1', '2024-01-10');
    thingsRepo.markDone('s-r1', '2024-01-10');
    expect(thingsRepo.doneOn('2024-01-10')).toEqual(['s-r1']);
    expect(thingsRepo.doneOn('2024-01-11')).toEqual([]);
  });
});
