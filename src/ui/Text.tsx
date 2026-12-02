import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { color as palette, type ColorToken, type TypeVariant, type } from '@/theme/tokens';

export type TextProps = RNTextProps & {
  variant?: TypeVariant;
  color?: ColorToken;
  /** Mono labels render in caps. */
  caps?: boolean;
};

/** The only text primitive. Maps variants to iOS text styles; Dynamic Type stays on. */
export function Text({
  variant = 'body',
  color = 'text',
  caps,
  style,
  children,
  ...rest
}: TextProps) {
  const isLabel = variant === 'label';
  return (
    <RNText
      maxFontSizeMultiplier={isLabel ? 1.6 : undefined}
      style={[type[variant], { color: palette[color] }, style]}
      {...rest}
    >
      {(caps ?? isLabel) && typeof children === 'string' ? children.toUpperCase() : children}
    </RNText>
  );
}
