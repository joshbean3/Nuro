/**
 * Design tokens. The only place raw colors and type sizes live (lint-enforced).
 * Source: docs/FRAMEWORK.md §12 and docs/IOS_HABIT_APP_REVIEW.md §10-12.
 * Light values arrive before M4; dark is the default theme.
 */
export const color = {
  bg: '#1A2230',
  bgRaised: '#222A39',
  surface: '#2A2C3A',
  line: '#3A4152',
  text: '#EDE6D8',
  textMuted: '#C4C8D0',
  textFaint: '#8A90A0',
  accentGlow: '#E8A77C',
  accentGlowDim: '#8C6A55',
  onAccent: '#1A2230',
  danger: '#E5806F',
} as const;

export type ColorToken = keyof typeof color;

/** 8pt grid with 4pt fine steps. */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
  screen: 20,
} as const;

export const radius = { sm: 8, md: 12, lg: 20, pill: 999 } as const;

export const font = {
  regular: 'InstrumentSans_400Regular',
  medium: 'InstrumentSans_500Medium',
  semibold: 'InstrumentSans_600SemiBold',
  mono: 'JetBrainsMono_400Regular',
  monoMedium: 'JetBrainsMono_500Medium',
  hand: 'Caveat_400Regular',
} as const;

/** iOS text styles (HIG sizes). Dynamic Type scales these at runtime. */
export const type = {
  largeTitle: { fontFamily: font.medium, fontSize: 34, lineHeight: 41 },
  title1: { fontFamily: font.medium, fontSize: 28, lineHeight: 34 },
  title2: { fontFamily: font.medium, fontSize: 22, lineHeight: 28 },
  headline: { fontFamily: font.semibold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  callout: { fontFamily: font.regular, fontSize: 16, lineHeight: 21 },
  footnote: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: font.mono, fontSize: 12, lineHeight: 16, letterSpacing: 1.6 },
  number: { fontFamily: font.monoMedium, fontSize: 48, lineHeight: 56 },
  hand: { fontFamily: font.hand, fontSize: 22, lineHeight: 26 },
} as const;

export type TypeVariant = keyof typeof type;

export const motion = {
  fast: 150,
  base: 250,
  slow: 400,
  spring: { damping: 18, stiffness: 180 },
} as const;

export const size = { tapMin: 44, cta: 56 } as const;
