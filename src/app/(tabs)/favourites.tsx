import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { OrbitXLogo } from '@/components/ui/OrbitXLogo';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { EmptyFavourites } from '@/features/favourites/components/EmptyFavourites';
import { FavouriteCard } from '@/features/favourites/components/FavouriteCard';
import { useFavourites } from '@/features/favourites/hooks/useFavourites';
import type { FavouriteArticle } from '@/features/favourites/types/favouriteTypes';
import { useTheme, useThemeContext } from '@/hooks/use-theme';

type SourceFilter = 'all' | 'nasa' | 'snapi';

const FILTERS: readonly { id: SourceFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'nasa', label: 'NASA' },
  { id: 'snapi', label: 'Space News' },
];

const keyExtractor = (item: FavouriteArticle) => item.id;

function ItemSeparator() {
  return <View style={styles.separator} />;
}

export default function FavouritesTabScreen() {
  const theme = useTheme();
  const { isDark } = useThemeContext();
  const { favourites } = useFavourites();
  const [filter, setFilter] = useState<SourceFilter>('all');

  const filteredFavourites = useMemo(() => {
    if (filter === 'all') return favourites;
    return favourites.filter((item) => item.source === filter);
  }, [favourites, filter]);

  const handleArticlePress = useCallback((articleId: string) => {
    router.push(`/details/${articleId}` as Href);
  }, []);

  const handleExplorePress = useCallback(() => {
    router.replace('/home');
  }, []);

  const renderItem: ListRenderItem<FavouriteArticle> = useCallback(
    ({ item }) => <FavouriteCard article={item} onPress={handleArticlePress} />,
    [handleArticlePress]
  );

  const ambientColors: readonly [string, string] = isDark
    ? ['rgba(146, 40, 245, 0.22)', 'rgba(11, 5, 32, 0)']
    : ['rgba(112, 34, 197, 0.12)', 'rgba(246, 242, 255, 0)'];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <LinearGradient
        colors={ambientColors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.ambientGlow}
        pointerEvents="none"
      />

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <FlatList
          data={filteredFavourites}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.headerBlock}>
              <View style={styles.logoRow}>
                <OrbitXLogo size={24} adaptive={!isDark} />
              </View>

              <Text style={[styles.title, { color: theme.text }]}>Favourites</Text>
              <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                Your saved discoveries in one place
              </Text>

              {favourites.length > 0 ? (
                <View style={styles.filterRow}>
                  {FILTERS.map((option) => {
                    const active = filter === option.id;
                    return (
                      <Pressable
                        key={option.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                        onPress={() => setFilter(option.id)}
                        style={({ pressed }) => [
                          styles.filterChip,
                          {
                            backgroundColor: active ? theme.primary : theme.card,
                            borderColor: active ? theme.accent : theme.border,
                            opacity: pressed ? 0.8 : 1,
                          },
                        ]}>
                        <Text
                          style={[
                            styles.filterText,
                            { color: active ? Colors.dark.text : theme.text },
                          ]}>
                          {option.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            <EmptyFavourites
              onExplorePress={favourites.length === 0 ? handleExplorePress : undefined}
            />
          }
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  ambientGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 220,
  },
  safeArea: {
    flex: 1,
  },
  listContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    paddingBottom: 112,
    flexGrow: 1,
  },
  headerBlock: {
    marginBottom: Spacing.three,
  },
  logoRow: {
    alignItems: 'flex-start',
    marginBottom: Spacing.three,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: Spacing.one,
    fontSize: 15,
    lineHeight: 22,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    marginTop: Spacing.three,
  },
  filterChip: {
    minHeight: 40,
    paddingHorizontal: Spacing.three + 2,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '700',
  },
  separator: {
    height: Spacing.three,
  },
});
