import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OrbitXLogo } from '@/components/ui/OrbitXLogo';
import { Colors, Spacing } from '@/constants/theme';
import { useTheme, useThemeContext } from '@/hooks/use-theme';

export interface HomeHeaderProps {
  firstName?: string;
  avatarUrl?: string;
  onLogoutPress: () => void;
  loggingOut?: boolean;
}

export function HomeHeader({
  firstName,
  avatarUrl,
  onLogoutPress,
  loggingOut = false,
}: HomeHeaderProps) {
  const theme = useTheme();
  const { isDark } = useThemeContext();
  const displayName = firstName?.trim() || 'Explorer';

  // Keep greeting readable over the cosmic banner in Dark Mode and over pale lavender in Light Mode
  const headingColor = isDark ? Colors.dark.text : theme.text;
  const subtitleColor = isDark ? Colors.dark.textSecondary : theme.textSecondary;

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Log out"
          disabled={loggingOut}
          onPress={onLogoutPress}
          style={({ pressed }) => [
            styles.iconButton,
            (pressed || loggingOut) && styles.pressed,
          ]}>
          <Feather name="log-out" size={21} color={headingColor} />
        </Pressable>

        <OrbitXLogo size={26} adaptive={!isDark} />

        <View style={styles.rightActions}>
          <View
            accessibilityLabel={`${displayName} profile avatar`}
            style={[
              styles.avatarCircle,
              {
                backgroundColor: theme.card,
                borderColor: theme.accent,
              },
            ]}>
            {avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                style={styles.avatarImage}
                contentFit="cover"
                accessibilityIgnoresInvertColors
              />
            ) : (
              <Feather name="user" size={18} color={theme.accent} />
            )}
          </View>
        </View>
      </View>

      <View style={styles.greetingBlock}>
        <Text style={[styles.greetingTitle, { color: headingColor }]}>
          Hello, {displayName}! 👋
        </Text>
        <Text style={[styles.greetingSubtitle, { color: subtitleColor }]}>
          Ready to explore the universe?
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: Spacing.three + 4,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.four + 6,
  },
  iconButton: {
    minWidth: 48,
    minHeight: 48,
    marginLeft: -Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightActions: {
    minWidth: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  greetingBlock: {
    gap: Spacing.one + 2,
  },
  greetingTitle: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  greetingSubtitle: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  pressed: {
    opacity: 0.65,
  },
});
