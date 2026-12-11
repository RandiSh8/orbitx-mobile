import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { FavouriteButton } from '@/features/favourites/components/FavouriteButton';
import type { FavouriteArticle } from '@/features/favourites/types/favouriteTypes';
import { formatPublishedDate } from '@/features/home/utils/dateUtils';
import { useTheme } from '@/hooks/use-theme';

export interface FavouriteCardProps {
  article: FavouriteArticle;
  onPress: (articleId: string) => void;
}

export const FavouriteCard = memo(function FavouriteCard({
  article,
  onPress,
}: FavouriteCardProps) {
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
        recyclingKey={`fav-${article.id}`}
        accessibilityIgnoresInvertColors
      />

      <View style={styles.content}>
        <View style={styles.metaRow}>
          <Text style={[styles.sourceText, { color: theme.accent }]} numberOfLines={1}>
            {article.newsSite}
          </Text>
          {formattedDate ? (
            <>
              <Text style={[styles.dot, { color: theme.textSecondary }]}>•</Text>
              <Text style={[styles.dateText, { color: theme.textSecondary }]} numberOfLines={1}>
                {formattedDate}
              </Text>
            </>
          ) : null}
        </View>

        <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
          {article.title}
        </Text>

        <Text style={[styles.summary, { color: theme.textSecondary }]} numberOfLines={2}>
          {article.summary}
        </Text>
      </View>

      <View style={styles.rightActions}>
        <FavouriteButton article={article} variant="icon" />
        <View
          style={[
            styles.arrowBadge,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}>
          <Feather name="arrow-right" size={14} color={theme.textSecondary} />
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    width: '100%',
    minHeight: 112,
    borderRadius: 18,
    borderWidth: 1.25,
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
    width: 84,
    height: 84,
    borderRadius: 14,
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
  rightActions: {
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  arrowBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

