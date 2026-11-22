import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OrbitXLogo } from '@/components/ui/OrbitXLogo';
import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

const WELCOME_BACKGROUND = require('@/assets/images/welcome-bg.jpg');

export function WelcomeScreen() {
  const handleGetStarted = () => {
    router.push('/register');
  };

  const handleLogIn = () => {
    router.push('/login');
  };

  return (
    <View style={styles.root}>
      {/* Welcome screen always uses dark branded space artwork */}
      <StatusBar style="light" />

      <Image
        source={WELCOME_BACKGROUND}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="top center"
        accessibilityIgnoresInvertColors
      />

      {/* Subtle atmospheric scrim to preserve text & button legibility across screen ratios */}
      <LinearGradient
        colors={['rgba(11, 5, 32, 0.08)', 'rgba(11, 5, 32, 0.35)', 'rgba(11, 5, 32, 0.88)']}
        locations={[0, 0.55, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.contentWrapper}>
          {/* Upper breathing room for the ringed planet artwork */}
          <View style={styles.topArtworkSpacer} />

          {/* Centered brand identity & value proposition */}
          <View style={styles.brandingSection}>
            <OrbitXLogo
              size={48}
              orbitColor={Colors.dark.text}
              accentColor={Colors.dark.primary}
            />

            <Text style={styles.subtitle}>Explore Beyond the Stars</Text>

            <View style={styles.dividerGlowWrapper}>
              <LinearGradient
                colors={[Colors.dark.primary, '#D7A3FF', Colors.dark.primary]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.dividerLine}
              />
            </View>

            <Text style={styles.description}>
              Discover stunning space images, astronomy insights and the latest space news.
            </Text>
          </View>

          {/* Mid-lower breathing room for the glowing planetary horizon */}
          <View style={styles.horizonSpacer} />

          {/* Primary call-to-action and login link */}
          <View style={styles.actionsSection}>
            <PrimaryButton
              label="Get Started"
              onPress={handleGetStarted}
              gradientColors={[Colors.dark.primary, Colors.dark.accent]}
            />

            <View style={styles.loginRow}>
              <Text style={styles.loginPrompt}>Already have an account? </Text>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Log In"
                onPress={handleLogIn}
                hitSlop={{ top: 12, bottom: 12, left: 8, right: 12 }}
                style={({ pressed }) => [styles.loginPressable, pressed && styles.loginPressed]}>
                <Text style={styles.loginLink}>Log In</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
  },
  contentWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  topArtworkSpacer: {
    flex: 1.05,
    minHeight: 140,
  },
  brandingSection: {
    alignItems: 'center',
    paddingHorizontal: Spacing.two,
  },
  subtitle: {
    marginTop: Spacing.two,
    fontSize: 19,
    lineHeight: 26,
    fontWeight: '400',
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  dividerGlowWrapper: {
    marginVertical: Spacing.four,
    shadowColor: Colors.dark.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 10,
    elevation: 6,
  },
  dividerLine: {
    width: 56,
    height: 4,
    borderRadius: 2,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '400',
    color: Colors.dark.textSecondary,
    textAlign: 'center',
    maxWidth: 320,
  },
  horizonSpacer: {
    flex: 0.75,
    minHeight: 48,
  },
  actionsSection: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: Spacing.one,
  },
  loginRow: {
    marginTop: Spacing.two,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  loginPrompt: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.dark.textSecondary,
  },
  loginPressable: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: Spacing.one,
  },
  loginPressed: {
    opacity: 0.7,
  },
  loginLink: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: Colors.dark.accent,
  },
});
