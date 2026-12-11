import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import type { SpaceArticle } from '@/features/home/types/articleTypes';
import { formatPublishedDate } from '@/features/home/utils/dateUtils';
import { useTheme } from '@/hooks/use-theme';

export interface FeaturedCardProps {
  article: SpaceArticle;
  onPress: (articleId: string) => void;
  onViewAllPress?: () => void;
}

export const FeaturedCard = memo(function FeaturedCard({
  article,
  onPress,
  onViewAllPress,
}: FeaturedCardProps) {
  const theme = useTheme();
  const formattedDate = formatPublishedDate(article.publishedAt);

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>Today&apos;s Highlight</Text>

        {onViewAllPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="View all articles"
            onPress={onViewAllPress}
            style={({ pressed }) => [styles.viewAllButton, pressed && styles.pressed]}>
            <Text style={[styles.viewAllText, { color: theme.accent }]}>View All</Text>
            <Feather name="arrow-right" size={14} color={theme.accent} />
          </Pressable>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Today's highlight: ${article.title}`}
        onPress={() => onPress(article.id)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
          pressed && styles.cardPressed,
        ]}>
        <Image
          source={{ uri: article.imageUrl }}
          style={[styles.image, { backgroundColor: theme.surface }]}
          contentFit="cover"
          transition={200}
          recyclingKey={`featured-${article.id}`}
          accessibilityIgnoresInvertColors
        />

        <View style={styles.content}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
            {article.title}
          </Text>

          <Text style={[styles.summary, { color: theme.textSecondary }]} numberOfLines={3}>
            {article.summary}
          </Text>

          <Text style={[styles.meta, { color: theme.accent }]} numberOfLines={1}>
            {article.newsSite}
            {formattedDate ? ` • ${formattedDate}` : ''}
          </Text>
        </View>

        <View style={[styles.arrowCircle, { backgroundColor: theme.primary }]}>
          <Feather name="arrow-right" size={16} color={Colors.dark.text} />
        </View>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  section: {
    width: '100%',
    marginBottom: Spacing.four,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.two + 4,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: -0.2,
  },
  viewAllButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: Spacing.two,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '700',
  },
  card: {
    width: '100%',
    minHeight: 132,
    borderRadius: 20,
    borderWidth: 1.25,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  pressed: {
    opacity: 0.7,
  },
  image: {
    width: 112,
    height: 102,
    borderRadius: 14,
  },
  content: {
    flex: 1,
    gap: 5,
  },
  title: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '800',
  },
  summary: {
    fontSize: 12,
    lineHeight: 17,
  },
  meta: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '600',
  },
  arrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
