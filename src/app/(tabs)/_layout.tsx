import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, Tabs, type Href } from 'expo-router';
import type { ComponentProps } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type TabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>['tabBar']>>[0];

function FloatingTabBar({ state, descriptors }: TabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, Platform.OS === 'android' ? 10 : 14);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.floatingWrapper, { bottom: bottomOffset }]}>
      <View
        style={[
          styles.pillContainer,
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            shadowColor: theme.primary,
          },
        ]}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.title === 'string' ? options.title : route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            if (!isFocused) {
              router.navigate(`/${route.name}` as Href);
            }
          };

          const iconColor = isFocused ? Colors.dark.text : theme.textSecondary;

          const renderIcon = () => {
            if (route.name === 'home') {
              return (
                <Ionicons
                  name={isFocused ? 'home' : 'home-outline'}
                  size={20}
                  color={iconColor}
                />
              );
            }
            if (route.name === 'favourites') {
              return <Feather name="heart" size={20} color={iconColor} />;
            }
            return <Feather name="user" size={20} color={iconColor} />;
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              onPress={onPress}
              style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}>
              {isFocused ? (
                <LinearGradient
                  colors={[theme.primary, theme.accent]}
                  start={{ x: 0, y: 0.5 }}
                  end={{ x: 1, y: 0.5 }}
                  style={styles.activePill}>
                  {renderIcon()}
                  <Text style={[styles.tabLabel, { color: Colors.dark.text }]}>
                    {label}
                  </Text>
                </LinearGradient>
              ) : (
                <View style={styles.inactivePill}>
                  {renderIcon()}
                  <Text style={[styles.tabLabel, { color: theme.textSecondary }]}>
                    {label}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}>
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="favourites" options={{ title: 'Favourites' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  floatingWrapper: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    alignItems: 'center',
  },
  pillContainer: {
    width: '100%',
    maxWidth: 460,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
    borderRadius: 34,
    borderWidth: 1.25,
    elevation: 12,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
  },
  tabItem: {
    flex: 1,
    minHeight: 52,
  },
  activePill: {
    flex: 1,
    minHeight: 52,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  inactivePill: {
    flex: 1,
    minHeight: 52,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
