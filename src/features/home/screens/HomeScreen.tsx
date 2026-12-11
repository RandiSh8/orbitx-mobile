import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { useCallback } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  type ListRenderItem,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { logoutUser } from '@/features/auth/store/authThunks';
import { ArticleCard } from '@/features/home/components/ArticleCard';
import {
  CategoryGrid,
  type CategoryTileId,
} from '@/features/home/components/CategoryGrid';
import { EmptyState } from '@/features/home/components/EmptyState';
import { ErrorView } from '@/features/home/components/ErrorView';
import { HomeHeader } from '@/features/home/components/HomeHeader';
import { LoadingCard } from '@/features/home/components/LoadingCard';
import { SearchBar } from '@/features/home/components/SearchBar';
import { useHomeFeed } from '@/features/home/hooks/useHomeFeed';
import type { HomeCategoryId, SpaceArticle } from '@/features/home/types/articleTypes';
import { OfflineBanner } from '@/features/offline/components/OfflineBanner';
import { useTheme, useThemeContext } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const HOME_BANNER = require('@/assets/images/home-banner.jpg');

const CATEGORY_HEADINGS: Record<HomeCategoryId, string> = {
  all: 'Latest Articles',
  planets: 'Planets',
  galaxies: 'Galaxies',
  missions: 'Missions',
  discover: 'Discover',
};

const keyExtractor = (item: SpaceArticle) => item.id;

function ItemSeparator() {
  return <View style={styles.separator} />;
}

export function HomeScreen() {
  const theme = useTheme();
  const { isDark } = useThemeContext();
  const dispatch = useAppDispatch();
  const { user, loading: loggingOut } = useAppSelector((state) => state.auth);

  const {
    articles,
    loading,
    refreshing,
    error,
    isOnline,
    isReconnectingSync,
    offlineRefreshMessage,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    retry,
    refresh,
  } = useHomeFeed();

  const handleArticlePress = useCallback((articleId: string) => {
    router.push(`/details/${articleId}` as Href);
  }, []);

  const handleLogout = useCallback(() => {
    if (loggingOut) return;
    dispatch(logoutUser());
  }, [dispatch, loggingOut]);

  const handleSelectCategory = useCallback(
    (categoryId: CategoryTileId) => {
      setSearchQuery('');
      setActiveCategory(activeCategory === categoryId ? 'all' : categoryId);
    },
    [activeCategory, setActiveCategory, setSearchQuery]
  );

  const handleSearchChange = useCallback(
    (text: string) => {
      if (activeCategory !== 'all') {
        setActiveCategory('all');
      }
      setSearchQuery(text);
    },
    [activeCategory, setActiveCategory, setSearchQuery]
  );

  const handleShowAll = useCallback(() => {
    setActiveCategory('all');
    setSearchQuery('');
  }, [setActiveCategory, setSearchQuery]);

  const renderArticle: ListRenderItem<SpaceArticle> = useCallback(
    ({ item }) => <ArticleCard article={item} onPress={handleArticlePress} />,
    [handleArticlePress]
  );

  const showSkeletons = loading && !refreshing;
  const showError = !showSkeletons && Boolean(error) && articles.length === 0;
  const showEmpty = !showSkeletons && !error && articles.length === 0;
  const listData = showSkeletons || showError || showEmpty ? [] : articles;
  const isFiltered = activeCategory !== 'all' || searchQuery.trim().length > 0;

  const bannerFadeColors: readonly [string, string, string] = isDark
    ? ['rgba(11, 5, 32, 0.25)', 'rgba(11, 5, 32, 0.55)', theme.background]
    : ['rgba(246, 242, 255, 0.55)', 'rgba(246, 242, 255, 0.85)', theme.background];

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={styles.bannerContainer} pointerEvents="none">
        <Image
          source={HOME_BANNER}
          style={[styles.bannerImage, !isDark && styles.lightBannerImage]}
          contentFit="cover"
          contentPosition="top center"
          accessibilityIgnoresInvertColors
        />
        <LinearGradient
          colors={bannerFadeColors}
          locations={[0, 0.65, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <FlatList
          data={listData}
          renderItem={renderArticle}
          keyExtractor={keyExtractor}
          ItemSeparatorComponent={ItemSeparator}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          removeClippedSubviews
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refresh}
              tintColor={theme.primary}
              colors={[theme.primary, theme.accent]}
              progressBackgroundColor={theme.surface}
            />
          }
          ListHeaderComponent={
            <View style={styles.headerWrapper}>
              <HomeHeader
                firstName={user?.firstName || user?.username}
                avatarUrl={user?.image}
                onLogoutPress={handleLogout}
                loggingOut={loggingOut}
              />

              <OfflineBanner
                isOnline={isOnline}
                isReconnectingSync={isReconnectingSync}
                offlineRefreshMessage={offlineRefreshMessage}
              />

              <SearchBar value={searchQuery} onChangeText={handleSearchChange} />

              <CategoryGrid
                activeCategory={activeCategory}
                onSelectCategory={handleSelectCategory}
              />

              {showSkeletons ? (
                <View>
                  <LoadingCard variant="article" />
                  <LoadingCard variant="article" />
                  <LoadingCard variant="article" />
                  <LoadingCard variant="article" />
                </View>
              ) : null}

              {showError && error ? <ErrorView message={error} onRetry={retry} /> : null}

              {showEmpty ? (
                <EmptyState
                  title={
                    searchQuery.trim()
                      ? 'No matching articles found.'
                      : 'No space articles available.'
                  }
                  subtitle={
                    searchQuery.trim()
                      ? `We could not find any space news matching "${searchQuery.trim()}".`
                      : 'Pull down to refresh and check for the latest cosmic updates.'
                  }
                  actionLabel={isFiltered ? 'Show All' : undefined}
                  onActionPress={isFiltered ? handleShowAll : undefined}
                />
              ) : null}

              {!showSkeletons && !showError && articles.length > 0 ? (
                <View style={styles.sectionHeaderRow}>
                  <Text style={[styles.sectionHeading, { color: theme.text }]}>
                    {searchQuery.trim()
                      ? `Results for "${searchQuery.trim()}"`
                      : CATEGORY_HEADINGS[activeCategory]}
                  </Text>

                  {isFiltered ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={handleShowAll}
                      style={({ pressed }) => [styles.showAllButton, pressed && styles.pressed]}>
                      <Text style={[styles.showAllText, { color: theme.accent }]}>Show All</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
            </View>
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
  bannerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 290,
    overflow: 'hidden',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  lightBannerImage: {
    opacity: 0.25,
  },
  safeArea: {
    flex: 1,
  },
  listContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.one,
    paddingBottom: 112,
    flexGrow: 1,
  },
  headerWrapper: {
    width: '100%',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.three,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  showAllButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingLeft: Spacing.two,
  },
  showAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
  separator: {
    height: Spacing.three,
  },
});
