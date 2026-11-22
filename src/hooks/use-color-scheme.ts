import { useContext } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

import { ThemeContext } from '@/context/theme-context';

export function useColorScheme() {
  const themeContext = useContext(ThemeContext);
  const systemColorScheme = useRNColorScheme();

  if (themeContext) {
    return themeContext.resolvedTheme;
  }

  return systemColorScheme;
}
