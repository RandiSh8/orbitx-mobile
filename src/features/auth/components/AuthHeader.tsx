import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { OrbitXLogo } from '@/components/ui/OrbitXLogo';
import { Colors, Spacing } from '@/constants/theme';

const PLANET_EMBLEM = require('@/assets/images/orbitx-planet.jpg');

export interface AuthHeaderProps {
  onBackPress: () => void;
  title: string;
  subtitle?: string;
  /** Reduces vertical spacing for denser forms like Create Account. */
  compact?: boolean;
  backAccessibilityLabel?: string;
}

export function AuthHeader({
  onBackPress,
  title,
  subtitle,
  compact = false,
  backAccessibilityLabel = 'Go back',
}: AuthHeaderProps) {
  const planetSize = compact ? 86 : 104;
  const logoSize = compact ? 36 : 40;

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={backAccessibilityLabel}
          onPress={onBackPress}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <Feather name="arrow-left" size={24} color={Colors.dark.text} />
        </Pressable>
      </View>

      <View style={[styles.brandBlock, compact && styles.compactBrandBlock]}>
        <View style={[styles.planetWrapper, { width: planetSize, height: planetSize * 0.72 }]}>
          <Image
            source={PLANET_EMBLEM}
            style={styles.planetImage}
            contentFit="contain"
            accessibilityIgnoresInvertColors
          />
        </View>

        <OrbitXLogo
          size={logoSize}
          orbitColor={Colors.dark.text}
          accentColor={Colors.dark.primary}
          style={styles.logo}
        />

        <View style={[styles.dividerGlowWrapper, compact && styles.compactDivider]}>
          <LinearGradient
            colors={[Colors.dark.primary, '#D7A3FF', Colors.dark.primary]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.dividerLine}
          />
        </View>

        <Text style={[styles.title, compact && styles.compactTitle]}>{title}</Text>

        {subtitle ? (
          <Text style={[styles.subtitle, compact && styles.compactSubtitle]}>{subtitle}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: Spacing.four,
  },
  compactContainer: {
    marginBottom: Spacing.three,
  },
  topBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  backButton: {
    minWidth: 48,
    minHeight: 48,
    marginLeft: -Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  brandBlock: {
    alignItems: 'center',
    marginTop: -Spacing.three,
  },
  compactBrandBlock: {
    marginTop: -Spacing.four,
  },
  planetWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: 48,
  },
  planetImage: {
    width: '100%',
    height: '100%',
  },
  logo: {
    marginTop: 2,
  },
  dividerGlowWrapper: {
    marginTop: Spacing.two + 4,
    marginBottom: Spacing.three + 4,
    shadowColor: Colors.dark.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 6,
  },
  compactDivider: {
    marginTop: Spacing.two,
    marginBottom: Spacing.two + 4,
  },
  dividerLine: {
    width: 56,
    height: 4,
    borderRadius: 2,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    color: Colors.dark.text,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  compactTitle: {
    fontSize: 28,
    lineHeight: 34,
  },
  subtitle: {
    marginTop: Spacing.two,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
  },
  compactSubtitle: {
    marginTop: Spacing.one + 2,
    fontSize: 14,
    lineHeight: 20,
  },
});

