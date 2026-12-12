import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { logoutUser } from '@/features/auth/store/authThunks';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import { getCachedArticleCount } from '@/features/offline/storage/cacheStorage';
import { useThemeContext } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const ASTRONAUT_AVATAR = require('@/assets/images/astronaut-avatar.jpg');
const LOGOUT_ACCENT = '#FF6B8A';

export default function ProfileTabScreen() {
  const { colors: theme, isDark, setPreference } = useThemeContext();
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector((state) => state.auth);
  const { favourites } = useFavourites();
  const [discoveriesViewed, setDiscoveriesViewed] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void getCachedArticleCount().then((count) => {
        if (active) {
          setDiscoveriesViewed(count);
        }
      });
      return () => {
        active = false;
      };
    }, [])
  );

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username
    : 'Space Explorer';

  const handleToggleDarkMode = (nextDark: boolean) => {
    void setPreference(nextDark ? 'dark' : 'light');
  };

  const handleAboutPress = () => {
    Alert.alert(
      'About OrbitX',
      'OrbitX is a Space & Science Discovery app built with React Native, Expo Router, Redux Toolkit, Spaceflight News API v4, and NASA Image Library API with full offline-first support.'
    );
  };

  const handleLogout = () => {
    if (loading) return;
    dispatch(logoutUser());
  };

  const ambientColors: readonly [string, string] = isDark
    ? ['rgba(146, 40, 245, 0.22)', 'rgba(11, 5, 32, 0)']
    : ['rgba(112, 34, 197, 0.12)', 'rgba(246, 242, 255, 0)'];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <LinearGradient
        colors={ambientColors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.ambientGlow}
        pointerEvents="none"
      />

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.contentWrapper}>
            {/* Top Header */}
            <View style={styles.headerRow}>
              <Text style={[styles.headerTitle, { color: theme.text }]}>Profile</Text>
            </View>

            {/* Avatar & Identity */}
            <View style={styles.identityBlock}>
              <View
                style={[
                  styles.avatarFrame,
                  {
                    borderColor: theme.accent,
                    backgroundColor: theme.card,
                    shadowColor: theme.primary,
                  },
                ]}>
                <Image
                  source={ASTRONAUT_AVATAR}
                  style={styles.avatarImage}
                  contentFit="cover"
                  accessibilityIgnoresInvertColors
                />
              </View>

              <Text style={[styles.displayName, { color: theme.text }]}>{displayName}</Text>
              <Text style={[styles.roleSubtitle, { color: theme.textSecondary }]}>
                Space Explorer
              </Text>
            </View>

            {/* Stats Card */}
            <View
              style={[
                styles.statsCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="View favourites"
                onPress={() => router.navigate('/favourites')}
                style={({ pressed }) => [styles.statColumn, pressed && styles.pressed]}>
                <Feather name="heart" size={24} color={theme.accent} />
                <Text style={[styles.statNumber, { color: theme.text }]}>
                  {favourites.length}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Favourites</Text>
              </Pressable>

              <View style={[styles.statDivider, { backgroundColor: theme.border }]} />

              <View style={styles.statColumn}>
                <Feather name="layers" size={24} color={theme.accent} />
                <Text style={[styles.statNumber, { color: theme.text }]}>
                  {discoveriesViewed}
                </Text>
                <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                  Discoveries Viewed
                </Text>
              </View>
            </View>

            {/* Settings Menu Card */}
            <View
              style={[
                styles.menuCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                },
              ]}>
              {/* Dark Mode Toggle Row */}
              <View style={styles.menuRow}>
                <View style={styles.menuRowLeft}>
                  <Feather name="moon" size={21} color={theme.text} />
                  <Text style={[styles.menuLabel, { color: theme.text }]}>Dark Mode</Text>
                </View>

                <Switch
                  value={isDark}
                  onValueChange={handleToggleDarkMode}
                  trackColor={{ false: theme.border, true: theme.primary }}
                  thumbColor={Colors.dark.text}
                  accessibilityLabel="Toggle Dark Mode"
                />
              </View>

              <View style={[styles.menuDivider, { backgroundColor: theme.border }]} />

              {/* About OrbitX Row */}
              <Pressable
                accessibilityRole="button"
                onPress={handleAboutPress}
                style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
                <View style={styles.menuRowLeft}>
                  <Feather name="info" size={21} color={theme.text} />
                  <Text style={[styles.menuLabel, { color: theme.text }]}>About OrbitX</Text>
                </View>

                <Feather name="chevron-right" size={20} color={theme.textSecondary} />
              </Pressable>

              <View style={[styles.menuDivider, { backgroundColor: theme.border }]} />

              {/* Logout Row */}
              <Pressable
                accessibilityRole="button"
                disabled={loading}
                onPress={handleLogout}
                style={({ pressed }) => [
                  styles.menuRow,
                  (pressed || loading) && styles.pressed,
                ]}>
                <View style={styles.menuRowLeft}>
                  <Feather name="log-out" size={21} color={LOGOUT_ACCENT} />
                  <Text style={[styles.menuLabel, { color: LOGOUT_ACCENT }]}>Logout</Text>
                </View>

                {loading ? (
                  <ActivityIndicator size="small" color={LOGOUT_ACCENT} />
                ) : (
                  <Feather name="chevron-right" size={20} color={theme.textSecondary} />
                )}
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  ambientGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.one,
    paddingBottom: 112,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  headerRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.two,
    marginBottom: Spacing.three,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  identityBlock: {
    alignItems: 'center',
    marginBottom: Spacing.four,
  },
  avatarFrame: {
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 2,
    overflow: 'hidden',
    marginBottom: Spacing.three,
    elevation: 8,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  displayName: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  roleSubtitle: {
    marginTop: 4,
    fontSize: 15,
    fontWeight: '500',
  },
  statsCard: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1.25,
    paddingVertical: Spacing.three + 4,
    paddingHorizontal: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.three + 4,
  },
  statColumn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  statDivider: {
    width: 1,
    height: 54,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  menuCard: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1.25,
    overflow: 'hidden',
  },
  menuRow: {
    minHeight: 60,
    paddingHorizontal: Spacing.three + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  menuDivider: {
    height: 1,
    marginHorizontal: Spacing.three + 4,
  },
  pressed: {
    opacity: 0.72,
  },
});
