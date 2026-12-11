import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { formatDetailsDate } from '@/features/details/utils/formatDetailsDate';
import { useTheme } from '@/hooks/use-theme';

export interface MetadataRowProps {
  sourceName: string;
  publishedAt: string;
  author?: string;
  mediaType: string;
}

export function MetadataRow({
  sourceName,
  publishedAt,
  author,
  mediaType,
}: MetadataRowProps) {
  const theme = useTheme();
  const formattedDate = formatDetailsDate(publishedAt);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.card,
          borderColor: theme.border,
        },
      ]}>
      <View style={styles.cell}>
        <View style={styles.labelRow}>
          <Feather name="globe" size={13} color={theme.accent} />
          <Text style={[styles.label, { color: theme.textSecondary }]}>Source</Text>
        </View>
        <Text style={[styles.value, { color: theme.text }]} numberOfLines={1}>
          {sourceName}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <View style={styles.cell}>
        <View style={styles.labelRow}>
          <Feather name="calendar" size={13} color={theme.accent} />
          <Text style={[styles.label, { color: theme.textSecondary }]}>Published</Text>
        </View>
        <Text style={[styles.value, { color: theme.text }]} numberOfLines={1}>
          {formattedDate}
        </Text>
      </View>

      <View style={[styles.divider, { backgroundColor: theme.border }]} />

      <View style={styles.cell}>
        <View style={styles.labelRow}>
          <Feather name={author ? 'user' : 'layers'} size={13} color={theme.accent} />
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {author ? 'Author' : 'Type'}
          </Text>
        </View>
        <Text style={[styles.value, { color: theme.text }]} numberOfLines={1}>
          {author || mediaType}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1.25,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.two + 4,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  cell: {
    flex: 1,
    gap: 4,
    paddingHorizontal: Spacing.one,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 30,
  },
});

