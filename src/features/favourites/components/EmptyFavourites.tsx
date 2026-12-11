import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface EmptyFavouritesProps {
  onExplorePress?: () => void;
}

export function EmptyFavourites({ onExplorePress }: EmptyFavouritesProps) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}>
      <View
        style={[
          styles.iconCircle,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}>
        <Feather name="heart" size={28} color={theme.accent} />
      </View>

      <Text style={[styles.title, { color: theme.text }]}>No saved space stories yet</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        Explore the universe and save your favourites
      </Text>

      {onExplorePress ? (
        <PrimaryButton
          label="Explore Space"
          onPress={onExplorePress}
          style={styles.exploreButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.four,
    alignItems: 'center',
    gap: Spacing.two + 2,
    marginTop: Spacing.three,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.one,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    maxWidth: 280,
  },
  exploreButton: {
    marginTop: Spacing.two,
    maxWidth: 220,
  },
});

