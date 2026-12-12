import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { ArticleContent } from '@/features/details/components/ArticleContent';
import { ArticleHero } from '@/features/details/components/ArticleHero';
import { DetailsHeader } from '@/features/details/components/DetailsHeader';
import { DetailsSkeleton } from '@/features/details/components/DetailsSkeleton';
import { MetadataRow } from '@/features/details/components/MetadataRow';
import { useArticleDetails } from '@/features/details/hooks/useArticleDetails';
import { articleDetailsToFavourite } from '@/features/favourites/types/favouriteTypes';
import { EmptyState } from '@/features/home/components/EmptyState';
import { ErrorView } from '@/features/home/components/ErrorView';
import { useTheme, useThemeContext } from '@/hooks/use-theme';

export interface ArticleDetailsScreenProps {
  id: string;
}

export function ArticleDetailsScreen({ id }: ArticleDetailsScreenProps) {
  const theme = useTheme();
  const { isDark } = useThemeContext();
  const { article, loading, error, isNotFound, retry } = useArticleDetails(id);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/home');
    }
  }, []);

  const ambientColors: readonly [string, string] = isDark
    ? ['rgba(146, 40, 245, 0.24)', 'rgba(11, 5, 32, 0)']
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

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.contentWrapper}>
            <DetailsHeader
              onBackPress={handleBack}
              article={article ? articleDetailsToFavourite(article) : null}
              disableFavourite={loading || !article}
            />

            {loading ? <DetailsSkeleton /> : null}

            {!loading && isNotFound ? (
              <EmptyState
                title="Space story not found."
                subtitle={error ?? 'This article may have been moved or removed.'}
                actionLabel="Back to Home"
                onActionPress={handleBack}
              />
            ) : null}

            {!loading && !isNotFound && error ? (
              <View style={styles.errorContainer}>
                <ErrorView
                  message={error || 'Unable to load this space story.'}
                  onRetry={retry}
                />

                <Pressable
                  accessibilityRole="button"
                  onPress={handleBack}
                  style={({ pressed }) => [
                    styles.backHomeButton,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}>
                  <Text style={[styles.backHomeText, { color: theme.text }]}>Back to Feed</Text>
                </Pressable>
              </View>
            ) : null}

            {!loading && !error && article ? (
              <>
                <ArticleHero
                  title={article.title}
                  imageUrl={article.imageUrl}
                  badgeLabel={article.badgeLabel}
                />

                <MetadataRow
                  sourceName={article.sourceName}
                  publishedAt={article.publishedAt}
                  author={article.author}
                  mediaType={article.mediaType}
                />

                <ArticleContent
                  summary={article.summary}
                  articleUrl={article.articleUrl}
                  keywords={article.keywords}
                />
              </>
            ) : null}
          </View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  errorContainer: {
    width: '100%',
    alignItems: 'center',
    gap: Spacing.three,
  },
  backHomeButton: {
    minHeight: 48,
    paddingHorizontal: Spacing.four,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backHomeText: {
    fontSize: 15,
    fontWeight: '600',
  },
});

