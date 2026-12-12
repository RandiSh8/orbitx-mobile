import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

const AUTH_BACKGROUND = require('@/assets/images/auth-bg.jpg');

export interface AuthBackgroundProps {
  children: ReactNode;
}

export function AuthBackground({ children }: AuthBackgroundProps) {
  return (
    <View style={styles.root}>
      {/* Auth screens always use the branded dark purple space artwork */}
      <StatusBar style="light" />

      <Image
        source={AUTH_BACKGROUND}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition="center"
        pointerEvents="none"
        accessibilityIgnoresInvertColors
      />

      {/* Subtle cosmic veil to preserve input legibility while keeping galaxy and horizon vivid */}
      <LinearGradient
        colors={['rgba(11, 5, 32, 0.12)', 'rgba(11, 5, 32, 0.35)', 'rgba(11, 5, 32, 0.1)']}
        locations={[0, 0.5, 0.92]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.dark.background,
  },
});

