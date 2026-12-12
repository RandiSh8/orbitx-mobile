import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { Colors } from '@/constants/theme';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import type { FavouriteArticle } from '@/features/favourites/types/favouriteTypes';
import { useTheme } from '@/hooks/use-theme';

export interface FavouriteButtonProps {
  article: FavouriteArticle | null;
  /** 'circle' renders a 48dp circular header button; 'icon' renders a clean 44dp card action button. */
  variant?: 'circle' | 'icon';
  disabled?: boolean;
}

export function FavouriteButton({
  article,
  variant = 'circle',
  disabled = false,
}: FavouriteButtonProps) {
  const theme = useTheme();
  const { isFavourite, toggleFavourite } = useFavourites();
  const [scale] = useState(() => new Animated.Value(1));

  const isActive = article ? isFavourite(article.id) : false;
  const isDisabled = disabled || !article;

  const handlePress = () => {
    if (isDisabled || !article) return;

    toggleFavourite(article);

    Animated.sequence([
      Animated.spring(scale, {
        toValue: 1.26,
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

  const iconColor =
    variant === 'circle'
      ? isActive
        ? Colors.dark.text
        : theme.text
      : isActive
        ? theme.accent
        : theme.textSecondary;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isActive ? 'Remove from favourites' : 'Add to favourites'}
      accessibilityState={{ selected: isActive, disabled: isDisabled }}
      disabled={isDisabled}
      hitSlop={6}
      onPress={(event) => {
        event.stopPropagation();
        handlePress();
      }}
      style={({ pressed }) => [
        variant === 'circle' ? styles.circleButton : styles.iconButton,
        variant === 'circle' && {
          backgroundColor: isActive ? theme.primary : theme.card,
          borderColor: isActive ? theme.accent : theme.border,
        },
        (pressed || isDisabled) && styles.pressed,
      ]}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Ionicons
          name={isActive ? 'heart' : 'heart-outline'}
          size={variant === 'circle' ? 21 : 22}
          color={iconColor}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circleButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.72,
  },
});

