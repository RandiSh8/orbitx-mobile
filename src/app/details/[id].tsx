import { useLocalSearchParams } from 'expo-router';

import { ArticleDetailsScreen } from '@/features/details/screens/ArticleDetailsScreen';

export default function ArticleDetailsRoute() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const articleId = Array.isArray(id) ? (id[0] ?? '') : (id ?? '');

  return <ArticleDetailsScreen id={articleId} />;
}

