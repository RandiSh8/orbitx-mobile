import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OrbitXLogo } from '@/components/ui/OrbitXLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { logoutUser } from '@/features/auth/store/authThunks';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export default function HomePlaceholderScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { user, loading } = useAppSelector((state) => state.auth);

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(' ') || user.username
    : 'Explorer';

  const handleLogout = () => {
    if (loading) return;
    dispatch(logoutUser());
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <View style={styles.container}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}>
          <OrbitXLogo size={40} adaptive />

          <Text style={[styles.welcomeTitle, { color: theme.text }]}>
            Welcome, {displayName}
          </Text>

          {user?.email ? (
            <Text style={[styles.userEmail, { color: theme.textSecondary }]}>{user.email}</Text>
          ) : null}

          <Text style={[styles.placeholderNote, { color: theme.textSecondary }]}>
            You are signed in to OrbitX. The Space &amp; Science Home feed will be implemented in
            the next milestone.
          </Text>

          <PrimaryButton
            label="Logout"
            onPress={handleLogout}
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
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
  },
  card: {
    width: '100%',
    maxWidth: MaxContentWidth,
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.three,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  userEmail: {
    fontSize: 14,
    textAlign: 'center',
  },
  placeholderNote: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    maxWidth: 320,
  },
  logoutButton: {
    marginTop: Spacing.two,
  },
});

