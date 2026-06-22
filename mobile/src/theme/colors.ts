export const colors = {
  primary: '#1B2A4A',
  primaryLight: '#2D4268',
  accent: '#C4622D',
  accentLight: '#E8845A',
  gold: '#D4A843',
  goldSoft: '#FFF8E7',
  background: '#FAF7F4',
  surface: '#FFFFFF',
  surfaceMuted: '#F3EDE6',
  text: '#1A1A1A',
  textSecondary: '#5C5C5C',
  textOnPrimary: '#FFFFFF',
  textOnAccent: '#FFFFFF',
  border: '#E8E2DB',
  borderFocus: '#C4622D',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  error: '#DC2626',
  errorSoft: '#FEE2E2',
  warning: '#D97706',
  overlay: 'rgba(27, 42, 74, 0.45)',
  shadow: 'rgba(27, 42, 74, 0.12)',

  // Legacy aliases
  terracotta: '#C4622D',
  navy: '#1B2A4A',
  white: '#FFFFFF',
  textMuted: '#5C5C5C',
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
};

export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
  },
  soft: {
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
};
