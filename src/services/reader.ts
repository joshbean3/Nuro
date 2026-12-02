import * as WebBrowser from 'expo-web-browser';

import { color } from '@/theme/tokens';

/** Opens a page in the in-app reader (Safari View Controller, Reader mode when available). */
export function openInReader(url: string): void {
  WebBrowser.openBrowserAsync(url, {
    readerMode: true,
    controlsColor: color.accentGlow,
    toolbarColor: color.bg,
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
  }).catch(() => undefined);
}
