import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function DetailsSkeleton() {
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

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      <View
        style={[
          styles.heroPlaceholder,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}
      />

      <View style={styles.titleBlock}>
        <View style={[styles.titleLineWide, { backgroundColor: theme.border }]} />
        <View style={[styles.titleLineMedium, { backgroundColor: theme.border }]} />
      </View>

      <View
        style={[
          styles.metadataPlaceholder,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}>
        <View style={[styles.metaBar, { backgroundColor: theme.border }]} />
        <View style={[styles.metaBar, { backgroundColor: theme.border }]} />
        <View style={[styles.metaBar, { backgroundColor: theme.border }]} />
      </View>

      <View
        style={[
          styles.contentPlaceholder,
          { backgroundColor: theme.card, borderColor: theme.border },
        ]}>
        <View style={[styles.contentHeading, { backgroundColor: theme.border }]} />
        <View style={[styles.bodyLine, { backgroundColor: theme.border }]} />
        <View style={[styles.bodyLine, { backgroundColor: theme.border }]} />
        <View style={[styles.bodyLineShort, { backgroundColor: theme.border }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: Spacing.three,
  },
  heroPlaceholder: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 20,
    borderWidth: 1,
  },
  titleBlock: {
    gap: Spacing.two,
  },
  titleLineWide: {
    width: '92%',
    height: 22,
    borderRadius: 10,
  },
  titleLineMedium: {
    width: '68%',
    height: 22,
    borderRadius: 10,
  },
  metadataPlaceholder: {
    width: '100%',
    height: 64,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  metaBar: {
    flex: 1,
    height: 16,
    borderRadius: 8,
  },
  contentPlaceholder: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1,
    padding: Spacing.three + 4,
    gap: Spacing.two + 4,
  },
  contentHeading: {
    width: '44%',
    height: 16,
    borderRadius: 8,
  },
  bodyLine: {
    width: '100%',
    height: 13,
    borderRadius: 6,
  },
  bodyLineShort: {
    width: '72%',
    height: 13,
    borderRadius: 6,
  },
});

