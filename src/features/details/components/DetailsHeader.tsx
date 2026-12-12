import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { OrbitXLogo } from '@/components/ui/OrbitXLogo';
import { Spacing } from '@/constants/theme';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import type { FavouriteArticle } from '@/features/favourites/types/favouriteTypes';
import { useTheme, useThemeContext } from '@/hooks/use-theme';

export interface DetailsHeaderProps {
  onBackPress: () => void;
  article: FavouriteArticle | null;
  disableFavourite?: boolean;
}

export function DetailsHeader({
  onBackPress,
  article,
  disableFavourite = false,
}: DetailsHeaderProps) {
  const theme = useTheme();
  const { isDark } = useThemeContext();

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={onBackPress}
        style={({ pressed }) => [
          styles.backButton,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            opacity: pressed ? 0.75 : 1,
          },
        ]}>
        <Feather name="arrow-left" size={20} color={theme.text} />
      </Pressable>

      <OrbitXLogo size={24} adaptive={!isDark} />

      <FavouriteButton article={article} variant="circle" disabled={disableFavourite} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.two,
    marginBottom: Spacing.three,
  },
  backButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.25,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
