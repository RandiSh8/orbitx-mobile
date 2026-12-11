import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export interface FavouriteButtonProps {
  /** Controlled favourite state (for future Redux integration). */
  isFavourite?: boolean;
  /** Controlled toggle callback (for future Redux integration). */
  onToggle?: (nextValue: boolean) => void;
  disabled?: boolean;
}

export function FavouriteButton({
  isFavourite: controlledFavourite,
  onToggle,
  disabled = false,
}: FavouriteButtonProps) {
  const theme = useTheme();
  const [localFavourite, setLocalFavourite] = useState(false);
  const scale = useRef(new Animated.Value(1)).current;

  const isControlled = typeof controlledFavourite === 'boolean';
  const isActive = isControlled ? controlledFavourite : localFavourite;

  const handlePress = () => {
    if (disabled) return;

    const nextValue = !isActive;
    if (!isControlled) {
      setLocalFavourite(nextValue);
    }
    onToggle?.(nextValue);

    Animated.sequence([
      Animated.spring(scale, {
        toValue: 1.24,
        speed: 35,
        bounciness: 12,
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        speed: 30,
        bounciness: 8,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isActive ? 'Remove from favourites' : 'Add to favourites'}
      accessibilityState={{ selected: isActive, disabled }}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: isActive ? theme.primary : theme.card,
          borderColor: isActive ? theme.accent : theme.border,
          opacity: pressed || disabled ? 0.78 : 1,
        },
      ]}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={isActive ? 'heart' : 'heart-outline'}
          size={21}
          color={isActive ? '#FFFFFF' : theme.text}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.25,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

