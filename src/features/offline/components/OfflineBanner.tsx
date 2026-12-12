import { Feather } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export interface OfflineBannerProps {
  isOnline: boolean;
  isReconnectingSync?: boolean;
  offlineRefreshMessage?: string | null;
}

export function OfflineBanner({
  isOnline,
  isReconnectingSync = false,
  offlineRefreshMessage = null,
}: OfflineBannerProps) {
  const theme = useTheme();
  const [fadeAnim] = useState(() => new Animated.Value(0));

  const shouldShow = !isOnline || isReconnectingSync;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: shouldShow ? 1 : 0,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [shouldShow, fadeAnim]);

  if (!shouldShow) {
    return null;
  }

  const isBackOnlineState = isOnline && isReconnectingSync;
  const message = isBackOnlineState
    ? 'Back online. Updating space feed...'
    : offlineRefreshMessage ?? 'You are offline. Showing saved space data.';

  return (
    <Animated.View
      accessibilityRole="alert"
      style={[
        styles.container,
        {
          backgroundColor: isBackOnlineState ? theme.primary : theme.card,
          borderColor: isBackOnlineState ? theme.accent : theme.border,
          opacity: fadeAnim,
        },
      ]}>
      <View
        style={[
          styles.iconBadge,
          {
            backgroundColor: isBackOnlineState
              ? 'rgba(255, 255, 255, 0.16)'
              : theme.surface,
          },
        ]}>
        <Feather
          name={isBackOnlineState ? 'refresh-cw' : 'wifi-off'}
          size={15}
          color={isBackOnlineState ? Colors.dark.text : theme.accent}
        />
      </View>

      <Text
        style={[
          styles.message,
          { color: isBackOnlineState ? Colors.dark.text : theme.text },
        ]}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 14,
    borderWidth: 1.25,
    paddingVertical: Spacing.two + 2,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two + 2,
    marginBottom: Spacing.three,
  },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
});

