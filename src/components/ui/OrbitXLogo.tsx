import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

import { Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface OrbitXLogoProps {
  /** Font size for the wordmark. Defaults to 48. */
  size?: number;
  /** Override color for "Orbit". Defaults to white on dark surfaces or theme text when adaptive is true. */
  orbitColor?: string;
  /** Override color for "X". Defaults to OrbitX primary purple. */
  accentColor?: string;
  /** When true, uses active theme primary text color instead of branded white. */
  adaptive?: boolean;
  style?: StyleProp<TextStyle>;
}

export function OrbitXLogo({
  size = 48,
  orbitColor,
  accentColor,
  adaptive = false,
  style,
}: OrbitXLogoProps) {
  const theme = useTheme();

  const resolvedOrbitColor = orbitColor ?? (adaptive ? theme.text : Colors.dark.text);
  const resolvedAccentColor = accentColor ?? (adaptive ? theme.primary : Colors.dark.primary);

  return (
    <Text
      accessibilityRole="header"
      accessibilityLabel="OrbitX"
      style={[
        styles.logo,
        {
          fontSize: size,
          lineHeight: Math.round(size * 1.15),
          color: resolvedOrbitColor,
        },
        style,
      ]}>
      Orbit
      <Text style={[styles.accentLetter, { color: resolvedAccentColor }]}>X</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  logo: {
    fontWeight: '800',
    letterSpacing: -1,
    textAlign: 'center',
  },
  accentLetter: {
    fontWeight: '800',
  },
});

