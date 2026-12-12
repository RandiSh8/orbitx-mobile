import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OrbitXLogo } from '@/components/ui/OrbitXLogo';
import { Colors, Spacing } from '@/constants/theme';
import { useTheme, useThemeContext } from '@/hooks/use-theme';

const ASTRONAUT_AVATAR = require('@/assets/images/astronaut-avatar.jpg');

export interface HomeHeaderProps {
  firstName?: string;
}

export function HomeHeader({ firstName }: HomeHeaderProps) {
  const theme = useTheme();
  const { isDark } = useThemeContext();
  const displayName = firstName?.trim() || 'Explorer';

  const headingColor = isDark ? Colors.dark.text : theme.text;
  const subtitleColor = isDark ? Colors.dark.textSecondary : theme.textSecondary;

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        <View style={styles.leftSpacer} />

        <OrbitXLogo size={26} adaptive={!isDark} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open profile"
          onPress={() => router.navigate('/profile')}
          style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}>
          <View
            style={[
              styles.avatarCircle,
              {
                backgroundColor: theme.card,
                borderColor: theme.accent,
              },
            ]}>
            <Image
              source={ASTRONAUT_AVATAR}
              style={styles.avatarImage}
              contentFit="cover"
              accessibilityIgnoresInvertColors
            />
          </View>
        </Pressable>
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
  leftSpacer: {
    width: 48,
  },
  avatarButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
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
