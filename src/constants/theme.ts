/**
 * OrbitX global design system tokens and color palettes for Light and Dark themes.
 */

import '@/global.css';

import { Platform } from 'react-native';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface ThemeColors {
  background: string;
  surface: string;
  card: string;
  primary: string;
  accent: string;
  text: string;
  textSecondary: string;
  border: string;
  /** Starter-compatible aliases mapped to the OrbitX palette */
  backgroundElement: string;
  backgroundSelected: string;
}

export const Colors: Record<ResolvedTheme, ThemeColors> = {
  light: {
    background: '#F6F2FF',
    surface: '#FFFFFF',
    card: '#FFFFFF',
    primary: '#7022C5',
    accent: '#8C43E8',
    text: '#24143D',
    textSecondary: '#655579',
    border: '#E6DAF5',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#E6DAF5',
  },
  dark: {
    background: '#0B0520',
    surface: '#160A35',
    card: '#281548',
    primary: '#9228F5',
    accent: '#B35CFF',
    text: '#FFFFFF',
    textSecondary: '#D7CCEA',
    border: '#473568',
    backgroundElement: '#160A35',
    backgroundSelected: '#473568',
  },
};

export type ThemeColor = keyof ThemeColors;

export const THEME_PREFERENCES: readonly ThemePreference[] = ['light', 'dark', 'system'];

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
