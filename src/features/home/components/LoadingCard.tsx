import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface LoadingCardProps {
  variant?: 'featured' | 'article';
}

export function LoadingCard({ variant = 'article' }: LoadingCardProps) {
  const theme = useTheme();
  const [opacity] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [opacity]);

  if (variant === 'featured') {
    return (
      <Animated.View
        style={[
          styles.featuredCard,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
            opacity,
          },
        ]}>
        <View style={[styles.featuredThumbnail, { backgroundColor: theme.border }]} />
        <View style={styles.featuredLines}>
          <View style={[styles.lineWide, { backgroundColor: theme.border }]} />
          <View style={[styles.lineMedium, { backgroundColor: theme.border }]} />
          <View style={[styles.lineShort, { backgroundColor: theme.border }]} />
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.articleCard,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
          opacity,
        },
      ]}>
      <View style={[styles.thumbnail, { backgroundColor: theme.border }]} />
      <View style={styles.articleLines}>
        <View style={[styles.lineShort, { backgroundColor: theme.border }]} />
        <View style={[styles.lineWide, { backgroundColor: theme.border }]} />
        <View style={[styles.lineMedium, { backgroundColor: theme.border }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    width: '100%',
    minHeight: 132,
    borderRadius: 20,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginBottom: Spacing.four,
  },
  featuredThumbnail: {
    width: 112,
    height: 102,
    borderRadius: 14,
  },
  featuredLines: {
    flex: 1,
    gap: Spacing.two,
  },
  articleCard: {
    width: '100%',
    minHeight: 112,
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    marginBottom: Spacing.three,
  },
  thumbnail: {
    width: 88,
    height: 88,
    borderRadius: 12,
  },
  articleLines: {
    flex: 1,
    gap: Spacing.two,
  },
  lineWide: {
    width: '92%',
    height: 14,
    borderRadius: 7,
  },
  lineMedium: {
    width: '70%',
    height: 12,
    borderRadius: 6,
  },
  lineShort: {
    width: '42%',
    height: 10,
    borderRadius: 5,
  },
});

