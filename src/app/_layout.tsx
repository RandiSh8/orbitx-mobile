import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { Provider } from 'react-redux';

import { ThemeProvider, useThemeContext } from '@/context/theme-context';
import { restoreSession } from '@/features/auth/store/authThunks';
import { restoreFavourites } from '@/features/favourites/store/favouritesSlice';
import { useNetworkStatusMonitor } from '@/features/offline/hooks/useNetworkStatus';
import { store } from '@/store';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

SplashScreen.preventAutoHideAsync().catch(() => {});

const PROTECTED_SEGMENTS = new Set(['(tabs)', 'home', 'details']);
const UNAUTH_ONLY_SEGMENTS = new Set(['login', 'register', 'forgot-password']);

function RootNavigator() {
  const { colors, isDark, isLoaded: isThemeLoaded } = useThemeContext();
  const dispatch = useAppDispatch();
  const { status, isRestoringSession } = useAppSelector((state) => state.auth);
  const isFavouritesHydrated = useAppSelector((state) => state.favourites.hydrated);
  const segments = useSegments();
  const router = useRouter();

  useNetworkStatusMonitor();

  const isAppReady = isThemeLoaded && !isRestoringSession && isFavouritesHydrated;

  useEffect(() => {
    dispatch(restoreSession());
    dispatch(restoreFavourites());
  }, [dispatch]);

  useEffect(() => {
    if (isAppReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [isAppReady]);

  useEffect(() => {
    if (isThemeLoaded && Platform.OS !== 'web') {
      SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
    }
  }, [isThemeLoaded, colors.background]);

  useEffect(() => {
    if (!isAppReady) {
      return;
    }

    const rootSegment = segments[0];
    const isProtectedRoute = Boolean(rootSegment && PROTECTED_SEGMENTS.has(rootSegment));
    const isWelcomeRoute = !rootSegment;
    const isAuthOnlyRoute = Boolean(rootSegment && UNAUTH_ONLY_SEGMENTS.has(rootSegment));

    if (status === 'authenticated' && (isWelcomeRoute || isAuthOnlyRoute)) {
      router.replace('/home');
    } else if (status !== 'authenticated' && isProtectedRoute) {
      router.replace('/login');
    }
  }, [isAppReady, status, segments, router]);

  if (!isAppReady) {
    return null;
  }

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <Stack
        screenOptions={{
          headerShown: false,
          headerStyle: {
            backgroundColor: colors.surface,
          },
          headerTintColor: colors.text,
          headerTitleStyle: {
            color: colors.text,
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="forgot-password" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="details/[id]" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </Provider>
  );
}
