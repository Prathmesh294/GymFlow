export const colors = {
  // Core canvas & surfaces (Dark Athletic Obsidian)
  bg: '#09090B',
  background: '#09090B',
  surface: '#121216',
  surfaceAlt: '#1A1A21',
  surfaceBright: '#23232C',
  navy: '#15151B',
  border: '#24242E',
  borderStrong: '#343444',

  // Signature Electric Volt Lime accent
  primary: '#C8F542',
  primaryDark: '#A8D425',
  primarySoft: 'rgba(200, 245, 66, 0.14)',
  primaryBorder: 'rgba(200, 245, 66, 0.32)',
  primaryText: '#0A0A0D',

  // Secondary & semantic accents
  secondary: '#38BDF8',
  secondarySoft: 'rgba(56, 189, 248, 0.14)',
  violet: '#A78BFA',
  violetSoft: 'rgba(167, 139, 250, 0.14)',

  success: '#22C55E',
  successSoft: 'rgba(34, 197, 94, 0.14)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.14)',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.14)',
  info: '#38BDF8',
  infoSoft: 'rgba(56, 189, 248, 0.14)',

  // Typography
  text: '#FAFAFA',
  textSecondary: '#B8B8C7',
  muted: '#7E7E93',
  dim: '#58586B',
  white: '#FFFFFF',
  overlay: 'rgba(0, 0, 0, 0.72)',
};

export const radius = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  pill: 999,
};

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
  glow: {
    shadowColor: '#C8F542',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.32,
    shadowRadius: 14,
    elevation: 8,
  },
  tabBar: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.45,
    shadowRadius: 20,
    elevation: 16,
  },
};

export const avatarPalette = [
  { bg: 'rgba(200, 245, 66, 0.15)', fg: '#C8F542', border: 'rgba(200, 245, 66, 0.3)' },
  { bg: 'rgba(56, 189, 248, 0.15)', fg: '#38BDF8', border: 'rgba(56, 189, 248, 0.3)' },
  { bg: 'rgba(167, 139, 250, 0.15)', fg: '#A78BFA', border: 'rgba(167, 139, 250, 0.3)' },
  { bg: 'rgba(34, 197, 94, 0.15)', fg: '#22C55E', border: 'rgba(34, 197, 94, 0.3)' },
  { bg: 'rgba(245, 158, 11, 0.15)', fg: '#F59E0B', border: 'rgba(245, 158, 11, 0.3)' },
  { bg: 'rgba(244, 114, 182, 0.15)', fg: '#F472B6', border: 'rgba(244, 114, 182, 0.3)' },
];
