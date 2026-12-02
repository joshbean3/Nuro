/**
 * Design tokens. The only place raw colors live (lint-enforced).
 * Source: docs/FRAMEWORK.md §12. Light values arrive before M4.
 */
export const color = {
  bg: '#1A2230',
  bgRaised: '#222A39',
  surface: '#2A2C3A',
  text: '#EDE6D8',
  textMuted: '#C4C8D0',
  accentGlow: '#E8A77C',
} as const;

export type ColorToken = keyof typeof color;
