/**
 * OrbitX theme hooks built on top of ThemeProvider and the shared color palette.
 */

import { useContext } from 'react';

import { Colors, type ThemeColors } from '@/constants/theme';
import { ThemeContext, useThemeContext } from '@/context/theme-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

export { useThemeContext };
export type { ResolvedTheme, ThemeColors, ThemePreference } from '@/constants/theme';

export function useTheme(): ThemeColors {
  const themeContext = useContext(ThemeContext);
  const scheme = useColorScheme();

  if (themeContext) {
    return themeContext.colors;
  }

  const theme = scheme === 'dark' ? 'dark' : 'light';
  return Colors[theme];
}
