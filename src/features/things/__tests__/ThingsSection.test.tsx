import { fireEvent, render, screen } from '@testing-library/react-native';

import { setDbForTests } from '@/data/db';
import { thingsRepo } from '@/data/things';
import type { ThingItem } from '@/domain/things/contract';
import { today } from '@/domain/time';
import { appClock } from '@/services/clock';

import { ThingsScreen } from '../ThingsScreen';
import { ThingsSection } from '../ThingsSection';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('react-native-webview', () => ({ WebView: () => null }));
jest.mock('expo-web-browser', () => ({
  openBrowserAsync: jest.fn(async () => ({})),
  WebBrowserPresentationStyle: {},
}));

const item = (kind: ThingItem['kind'], title: string): ThingItem => ({
  id: `id-${kind}`,
  kind,
  url: `https://example.org/${kind}`,
  title,
  source: `${kind} source`,
  author: null,
  minutes: 9,
  description: `${kind} description`,
  image: null,
  embedId: kind === 'video' ? 'abcdefghijk' : null,
  topics: [],
  why: `why ${kind}`,
  sample: false,
});

beforeEach(() => {
  setDbForTests(require('@/data/testDb').openTestDb());
  thingsRepo.store(
    today(appClock),
    [item('video', 'A talk'), item('newsletter', 'A post'), item('article', 'An essay')],
    'now',
  );
});

describe("Today's 3 accordion", () => {
  it('shows all three collapsed, with no full content until opened', async () => {
    await render(<ThingsSection />);
    for (const title of ['A talk', 'A post', 'An essay'])
      expect(screen.getByText(title)).toBeTruthy();
    expect(screen.queryByText('why article')).toBeNull();
    expect(screen.queryByText('Mark done')).toBeNull();
  });

  it('expands one box at a time to the full item', async () => {
    await render(<ThingsSection />);
    await fireEvent.press(screen.getByLabelText(/^Read: An essay/));
    expect(screen.getByText('why article')).toBeTruthy();
    expect(screen.getByText('article description')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText(/^Newsletter: A post/));
    expect(screen.getByText('why newsletter')).toBeTruthy();
    expect(screen.queryByText('why article')).toBeNull();
  });

  it('marks an item done from the expanded box', async () => {
    await render(<ThingsSection />);
    await fireEvent.press(screen.getByLabelText(/^Watch: A talk/));
    await fireEvent.press(screen.getByText('Mark done'));
    expect(thingsRepo.doneOn(today(appClock))).toEqual(['id-video']);
  });
});

describe('3 Things tab', () => {
  it('shows the same three boxes on their own page', async () => {
    await render(<ThingsScreen />);
    expect(screen.getByText('3 things worth your attention.')).toBeTruthy();
    for (const title of ['A talk', 'A post', 'An essay'])
      expect(screen.getByText(title)).toBeTruthy();
  });
});
