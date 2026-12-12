import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface ArticleHeroProps {
  title: string;
  imageUrl: string;
  badgeLabel: string;
}

export function ArticleHero({ title, imageUrl, badgeLabel }: ArticleHeroProps) {
  const theme = useTheme();
  const [imageLoading, setImageLoading] = useState(Boolean(imageUrl));
  const [imageError, setImageError] = useState(false);

  const hasValidImage = Boolean(imageUrl) && !imageError;

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.imageFrame,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}>
        {hasValidImage ? (
          <>
            <Image
              source={{ uri: imageUrl }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={220}
              onLoadEnd={() => setImageLoading(false)}
              onError={() => {
                setImageLoading(false);
                setImageError(true);
              }}
              accessibilityIgnoresInvertColors
            />

            <LinearGradient
              colors={['rgba(11, 5, 32, 0.05)', 'rgba(11, 5, 32, 0.58)']}
              locations={[0.45, 1]}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />

            {imageLoading ? (
              <View style={styles.loadingOverlay} pointerEvents="none">
                <ActivityIndicator size="small" color={theme.accent} />
              </View>
            ) : null}
          </>
        ) : (
          <View style={styles.fallbackBox}>
            <Feather name="image" size={32} color={theme.textSecondary} />
          </View>
        )}

        <View style={styles.badgeContainer}>
          <View style={[styles.badge, { backgroundColor: theme.primary }]}>
            <Text style={[styles.badgeText, { color: Colors.dark.text }]} numberOfLines={1}>
              {badgeLabel}
            </Text>
          </View>
        </View>
      </View>

      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: Spacing.three,
    marginBottom: Spacing.three,
  },
  imageFrame: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 20,
    borderWidth: 1.25,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackBox: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeContainer: {
    padding: Spacing.three,
    flexDirection: 'row',
  },
  badge: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});
