import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import type { SpaceArticle } from '@/features/home/types/articleTypes';
import { formatPublishedDate } from '@/features/home/utils/dateUtils';
import { useTheme } from '@/hooks/use-theme';

export interface ArticleCardProps {
  article: SpaceArticle;
  onPress: (articleId: string) => void;
}

export const ArticleCard = memo(function ArticleCard({ article, onPress }: ArticleCardProps) {
  const theme = useTheme();
  const formattedDate = formatPublishedDate(article.publishedAt);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={article.title}
      onPress={() => onPress(article.id)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
        pressed && styles.pressed,
      ]}>
      <Image
        source={{ uri: article.imageUrl }}
        style={[styles.thumbnail, { backgroundColor: theme.surface }]}
        contentFit="cover"
        transition={180}
        recyclingKey={`article-${article.id}`}
        accessibilityIgnoresInvertColors
      />

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <Text style={[styles.sourceText, { color: theme.accent }]} numberOfLines={1}>
            {article.newsSite}
          </Text>
          <Text style={[styles.dot, { color: theme.textSecondary }]}>•</Text>
          <Text style={[styles.dateText, { color: theme.textSecondary }]} numberOfLines={1}>
            {formattedDate}
          </Text>
        </View>

        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {article.title}
        </Text>

        <Text style={[styles.summary, { color: theme.textSecondary }]} numberOfLines={2}>
          {article.summary}
        </Text>
      </View>

      <View style={styles.actionsColumn}>
        <FavouriteButton article={article} variant="icon" />
        <Feather name="chevron-right" size={18} color={theme.textSecondary} />
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minHeight: 112,
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.992 }],
  },
  thumbnail: {
    width: 88,
    height: 88,
    borderRadius: 12,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sourceText: {
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  dot: {
    fontSize: 11,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '500',
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
  },
  summary: {
    fontSize: 12,
    lineHeight: 17,
  },
  actionsColumn: {
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    paddingVertical: 2,
  },
});

