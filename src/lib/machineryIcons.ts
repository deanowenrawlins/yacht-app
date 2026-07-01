import type { Ionicons } from '@expo/vector-icons';

type IconName = keyof typeof Ionicons.glyphMap;

export interface MachineryCategoryOption {
  key: string;
  label: string;
  icon: IconName;
}

export const MACHINERY_CATEGORIES: MachineryCategoryOption[] = [
  { key: 'engine', label: 'Engine', icon: 'cog' },
  { key: 'generator', label: 'Generator', icon: 'flash' },
  { key: 'electrical', label: 'Electrical', icon: 'flash-outline' },
  { key: 'plumbing', label: 'Plumbing', icon: 'water' },
  { key: 'hvac', label: 'AC / Heating', icon: 'thermometer' },
  { key: 'navigation', label: 'Navigation', icon: 'compass' },
  { key: 'safety', label: 'Safety', icon: 'shield-checkmark' },
  { key: 'deck', label: 'Deck', icon: 'boat' },
  { key: 'other', label: 'Other', icon: 'construct' },
];

export function iconForCategory(category: string): IconName {
  const match = MACHINERY_CATEGORIES.find((option) => option.key === category);
  return match?.icon ?? 'construct';
}
