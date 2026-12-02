import { renderRouter, screen } from 'expo-router/testing-library';

describe('navigation shell', () => {
  it('sends a fresh launch to the Today tab', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(screen).toHavePathname('/today');
    expect(screen.getByRole('header', { name: 'Today' })).toBeTruthy();
  });

  it('shows the four tabs from FRAMEWORK §4b', async () => {
    await renderRouter('./src/app', { initialUrl: '/today' });

    for (const label of ['today', 'practice', 'library', 'you']) {
      expect(screen.getByText(label)).toBeTruthy();
    }
  });
});
