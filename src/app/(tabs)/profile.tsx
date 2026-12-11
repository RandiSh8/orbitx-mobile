import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import {
  Colors,
  MaxContentWidth,
  Spacing,
  THEME_PREFERENCES,
  type ThemePreference,
} from '@/constants/theme';
import { logoutUser } from '@/features/auth/store/authThunks';
import { useThemeContext } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const PREFERENCE_LABELS: Record<ThemePreference, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
};

export default function ProfileTabScreen() {
  const { colors: theme, preference, setPreference } = useThemeContext();
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector((state) => state.auth);

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username
    : 'Explorer';

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={styles.container}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <View
            style={[
              styles.avatar,
              { backgroundColor: theme.card, borderColor: theme.primary },
            ]}>
            {user?.image ? (
              <Image source={{ uri: user.image }} style={styles.avatarImage} contentFit="cover" />
            ) : (
              <Feather name="user" size={30} color={theme.accent} />
            )}
          </View>

          <Text style={[styles.name, { color: theme.text }]}>{displayName}</Text>
          {user?.username ? (
            <Text style={[styles.username, { color: theme.accent }]}>@{user.username}</Text>
          ) : null}
          {user?.email ? (
            <Text style={[styles.email, { color: theme.textSecondary }]}>{user.email}</Text>
          ) : null}

          <View style={styles.appearanceSection}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Appearance</Text>
            <View style={styles.preferenceRow}>
              {THEME_PREFERENCES.map((option) => {
                const active = preference === option;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      void setPreference(option);
                    }}
                    style={[
                      styles.preferenceChip,
                      {
                        backgroundColor: active ? theme.primary : theme.card,
                        borderColor: active ? theme.primary : theme.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.preferenceText,
                        { color: active ? Colors.dark.text : theme.text },
                      ]}>
                      {PREFERENCE_LABELS[option]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <PrimaryButton
            label="Logout"
            onPress={() => {
              if (!loading) dispatch(logoutUser());
            }}
            loading={loading}
            disabled={loading}
            style={styles.logoutButton}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: 96,
  },
  card: {
    width: '100%',
    maxWidth: MaxContentWidth,
    borderRadius: 22,
    borderWidth: 1,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 2,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  avatarImage: { width: '100%', height: '100%' },
  name: { fontSize: 22, fontWeight: '800' },
  username: { fontSize: 14, fontWeight: '600' },
  email: { fontSize: 13 },
  appearanceSection: {
    width: '100%',
    marginTop: Spacing.three,
    gap: Spacing.two,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  preferenceRow: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  preferenceChip: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  preferenceText: {
    fontSize: 13,
    fontWeight: '700',
  },
  logoutButton: {
    marginTop: Spacing.three,
  },
});

