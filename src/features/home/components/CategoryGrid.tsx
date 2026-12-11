import { Image, type ImageSource } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { HomeCategoryId } from '@/features/home/types/articleTypes';
import { useTheme } from '@/hooks/use-theme';

export type CategoryTileId = Exclude<HomeCategoryId, 'all'>;

export interface HomeCategory {
  id: CategoryTileId;
  label: string;
  icon: ImageSource;
}

export const HOME_CATEGORIES: readonly HomeCategory[] = [
  {
    id: 'planets',
    label: 'Planets',
    icon: require('@/assets/images/category-planets.png'),
  },
  {
    id: 'galaxies',
    label: 'Galaxies',
    icon: require('@/assets/images/category-galaxies.png'),
  },
  {
    id: 'missions',
    label: 'Missions',
    icon: require('@/assets/images/category-missions.png'),
  },
  {
    id: 'discover',
    label: 'Discover',
    icon: require('@/assets/images/category-discover.png'),
  },
];

export interface CategoryGridProps {
  activeCategory: HomeCategoryId;
  onSelectCategory: (categoryId: CategoryTileId) => void;
}

export const CategoryGrid = memo(function CategoryGrid({
  activeCategory,
  onSelectCategory,
}: CategoryGridProps) {
  const theme = useTheme();

  return (
    <View style={styles.grid}>
      {HOME_CATEGORIES.map((category) => {
        const isActive = activeCategory === category.id;

        return (
          <Pressable
            key={category.id}
            accessibilityRole="button"
            accessibilityLabel={category.label}
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelectCategory(category.id)}
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: isActive ? theme.surface : theme.card,
                borderColor: isActive ? theme.accent : theme.border,
              },
              pressed && styles.pressed,
            ]}>
            <Image
              source={category.icon}
              style={styles.iconImage}
              contentFit="contain"
              accessibilityIgnoresInvertColors
            />

            <Text
              numberOfLines={1}
              style={[styles.label, { color: isActive ? theme.accent : theme.text }]}>
              {category.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.three,
    marginBottom: Spacing.four,
  },
  card: {
    width: '48%',
    minHeight: 108,
    borderRadius: 18,
    borderWidth: 1.25,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  iconImage: {
    width: 58,
    height: 58,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});
