import type { TextStyle } from 'react-native';

export const colors = {
  deep: '#041C24',
  sea: '#07303A',
  card: '#F4EFE4',
  ink: '#12282E',
  muted: '#5C7278',
  foam: '#E7F3EF',
  coral: '#E36A4F',
  line: '#D5E2DE',
  mist: '#8FB0B6',
  danger: '#C8452F',
  success: '#3FA58A',
  placeholder: '#8AA0A4',
  scrim: 'rgba(4,28,36,0.72)',
  hairline: 'rgba(231,243,239,0.16)',
  border: '#C9D5D2',
  blush: '#F8E7E1',
};

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const radius = {
  sm: 12,
  md: 18,
  lg: 22,
  xl: 28,
  pill: 999,
};

export const type = {
  display: { fontSize: 32, fontWeight: '700' } satisfies TextStyle,
  title: { fontSize: 22, fontWeight: '700' } satisfies TextStyle,
  heading: { fontSize: 20, fontWeight: '700' } satisfies TextStyle,
  body: { fontSize: 16, lineHeight: 23 } satisfies TextStyle,
  label: { fontSize: 15, fontWeight: '700' } satisfies TextStyle,
  caption: { fontSize: 13, lineHeight: 18 } satisfies TextStyle,
  kicker: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  } satisfies TextStyle,
};

export const motion = {
  quick: 140,
  base: 240,
  slow: 420,
};
