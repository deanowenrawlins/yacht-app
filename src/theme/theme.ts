// Big touch targets, high-contrast colors, minimal reliance on reading —
// this app is used with wet or gloved hands on a moving boat.

export const colors = {
  critical: '#D32F2F',
  soon: '#F5B400',
  canWait: '#2E6FDB',
  done: '#2E8B44',

  background: '#F4F6F8',
  surface: '#FFFFFF',
  text: '#111418',
  textMuted: '#5B6470',
  border: '#DCE1E6',
  accent: '#0B5FA5',
  danger: '#D32F2F',
} as const;

export const priorityColor = {
  critical: colors.critical,
  soon: colors.soon,
  can_wait: colors.canWait,
  done: colors.done,
} as const;

export const priorityLabel = {
  critical: 'Critical',
  soon: 'Soon',
  can_wait: 'Can wait',
  done: 'Done',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
} as const;

export const fontSize = {
  sm: 15,
  md: 18,
  lg: 22,
  xl: 28,
  xxl: 34,
} as const;

export const touchTarget = {
  minHeight: 64,
};
