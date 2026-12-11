import { Feather } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface ArticleContentProps {
  summary: string;
  articleUrl?: string;
  keywords?: string[];
}

export function ArticleContent({ summary, articleUrl, keywords }: ArticleContentProps) {
  const theme = useTheme();

  const handleOpenOriginal = async () => {
    if (!articleUrl) return;
    try {
      await WebBrowser.openBrowserAsync(articleUrl);
    } catch {
      // Ignore browser launch errors gracefully
    }
  };

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.border,
          },
        ]}>
        <View style={styles.headingRow}>
          <Feather name="star" size={16} color={theme.accent} />
          <Text style={[styles.heading, { color: theme.text }]}>About this Story</Text>
        </View>

        <Text style={[styles.bodyText, { color: theme.textSecondary }]}>{summary}</Text>

        {keywords && keywords.length > 0 ? (
          <View style={styles.keywordsRow}>
            {keywords.map((keyword) => (
              <View
                key={keyword}
                style={[
                  styles.keywordChip,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}>
                <Text style={[styles.keywordText, { color: theme.accent }]}>{keyword}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      {articleUrl ? (
        <PrimaryButton
          label="Read Full Article"
          onPress={() => {
            void handleOpenOriginal();
          }}
          style={styles.ctaButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: Spacing.four,
  },
  card: {
    width: '100%',
    borderRadius: 18,
    borderWidth: 1.25,
    padding: Spacing.three + 4,
    gap: Spacing.two + 4,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  heading: {
    fontSize: 17,
    fontWeight: '700',
  },
  bodyText: {
    fontSize: 15,
    lineHeight: 24,
  },
  keywordsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
    marginTop: Spacing.one,
  },
  keywordChip: {
    paddingHorizontal: Spacing.two + 4,
    paddingVertical: Spacing.one + 1,
    borderRadius: 999,
    borderWidth: 1,
  },
  keywordText: {
    fontSize: 12,
    fontWeight: '600',
  },
  ctaButton: {
    marginTop: Spacing.one,
  },
});

