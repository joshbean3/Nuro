/* Minimal Reanimated mock for Jest: animations resolve immediately to their final value. */
const { View, Text, Image, ScrollView } = require('react-native');

const identity = (v) => v;
const Animated = {
  View,
  Text,
  Image,
  ScrollView,
  createAnimatedComponent: identity,
};

module.exports = {
  __esModule: true,
  default: Animated,
  ...Animated,
  useSharedValue: (v) => ({ value: v }),
  useAnimatedStyle: (fn) => fn(),
  useDerivedValue: (fn) => ({ value: fn() }),
  useReducedMotion: () => false,
  withSpring: identity,
  withTiming: identity,
  withSequence: (...vals) => vals[vals.length - 1],
  withDelay: (_d, v) => v,
  withRepeat: identity,
  cancelAnimation: () => undefined,
  runOnJS: (fn) => fn,
  Easing: {
    linear: identity,
    ease: identity,
    out: () => identity,
    inOut: () => identity,
    bezier: () => identity,
  },
  FadeIn: { duration: () => ({}) },
  FadeOut: { duration: () => ({}) },
};
