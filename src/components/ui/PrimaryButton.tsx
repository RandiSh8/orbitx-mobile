import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface PrimaryButtonProps {
  /** Button label text. */
  label: string;
  /** Press handler. */
  onPress: () => void;
  /** Optional icon rendered on the right side of the button. */
  rightIcon?: ReactNode;
  /** Disables interaction and applies muted styling. */
  disabled?: boolean;
  /** Shows a loading spinner and prevents presses. */
  loading?: boolean;
  /** Optional gradient override; defaults to theme primary -> accent. */
  gradientColors?: readonly [string, string, ...string[]];
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

export function PrimaryButton({
  label,
  onPress,
  rightIcon,
  disabled = false,
  loading = false,
  gradientColors,
  style,
  labelStyle,
  accessibilityLabel,
}: PrimaryButtonProps) {
  const theme = useTheme();
  const isDisabled = disabled || loading;
  const colors: readonly [string, string, ...string[]] = gradientColors ?? [
    theme.primary,
    theme.accent,
  ];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.wrapper,
        { shadowColor: theme.primary },
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.gradient}>
        {loading ? (
          <ActivityIndicator size="small" color={Colors.dark.text} />
        ) : (
          <>
            <Text style={[styles.label, { color: Colors.dark.text }, labelStyle]}>{label}</Text>
            {rightIcon ? <View style={styles.rightIconContainer}>{rightIcon}</View> : null}
          </>
        )}
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    minHeight: 56,
    borderRadius: 28,
    overflow: 'hidden',
    elevation: 6,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 14,
  },
  gradient: {
    minHeight: 56,
    paddingHorizontal: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  rightIconContainer: {
    position: 'absolute',
    right: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.45,
  },
});

