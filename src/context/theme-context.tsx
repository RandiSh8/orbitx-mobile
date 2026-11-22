import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Platform, useColorScheme as useRNColorScheme } from 'react-native';

import {
  Colors,
  THEME_PREFERENCES,
  type ResolvedTheme,
  type ThemeColors,
  type ThemePreference,
} from '@/constants/theme';

export const THEME_STORAGE_KEY = '@orbitx/theme-preference';

export interface ThemeContextValue {
  /** User's saved appearance choice: 'light', 'dark', or 'system'. */
  preference: ThemePreference;
  /** Effective active theme after resolving 'system' against the device setting. */
  resolvedTheme: ResolvedTheme;
  /** Convenience boolean indicating whether Dark Mode is currently active. */
  isDark: boolean;
  /** Active OrbitX color palette for the resolved theme. */
  colors: ThemeColors;
  /** True once the persisted preference has been restored from AsyncStorage. */
  isLoaded: boolean;
  /** Updates the theme preference and persists it locally. */
  setPreference: (preference: ThemePreference) => Promise<void>;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

function isThemePreference(value: string | null): value is ThemePreference {
  return value !== null && (THEME_PREFERENCES as readonly string[]).includes(value);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemColorScheme = useRNColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadPreference() {
      try {
        const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (isMounted && isThemePreference(stored)) {
          setPreferenceState(stored);
        }
      } catch (error) {
        if (__DEV__) {
          console.warn('Failed to load theme preference from AsyncStorage:', error);
        }
      } finally {
        if (isMounted) {
          setIsLoaded(true);
        }
      }
    }

    loadPreference();

    return () => {
      isMounted = false;
    };
  }, []);

  const setPreference = useCallback(async (nextPreference: ThemePreference) => {
    setPreferenceState(nextPreference);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, nextPreference);
    } catch (error) {
      if (__DEV__) {
        console.warn('Failed to save theme preference to AsyncStorage:', error);
      }
    }
  }, []);

  const resolvedTheme: ResolvedTheme = useMemo(() => {
    if (preference === 'system') {
      if (Platform.OS === 'web' && !isLoaded) {
        return 'light';
      }
      return systemColorScheme === 'dark' ? 'dark' : 'light';
    }
    return preference;
  }, [preference, systemColorScheme, isLoaded]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      resolvedTheme,
      isDark: resolvedTheme === 'dark',
      colors: Colors[resolvedTheme],
      isLoaded,
      setPreference,
    }),
    [preference, resolvedTheme, isLoaded, setPreference]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Access full OrbitX theme state and controls (preference, resolvedTheme, isDark, colors, setPreference).
 * Intended for navigation layouts, theme-aware screens, and the Settings Appearance selector.
 */
export function useThemeContext(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
}

