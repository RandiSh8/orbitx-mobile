import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/ui/PrimaryButton';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { AuthBackground } from '@/features/auth/components/AuthBackground';
import { AuthHeader } from '@/features/auth/components/AuthHeader';
import { AuthInput } from '@/features/auth/components/AuthInput';

interface LoginErrors {
  identifier?: string;
  password?: string;
}

export function LoginScreen() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [devNotice, setDevNotice] = useState<string | null>(null);

  const validate = (): boolean => {
    const nextErrors: LoginErrors = {};

    if (!identifier.trim()) {
      nextErrors.identifier = 'Please enter your email or username.';
    }

    if (!password) {
      nextErrors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = () => {
    setDevNotice(null);
    if (!validate()) {
      return;
    }

    setDevNotice(
      'UI preview only: authentication is not connected yet. Login will be enabled in the next milestone.'
    );
  };

  return (
    <AuthBackground>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.keyboardAvoiding}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.contentWrapper}>
              <AuthHeader
                onBackPress={() => router.replace('/')}
                backAccessibilityLabel="Back to Welcome"
                title="Welcome Back"
                subtitle="Sign in to continue exploring the universe"
              />

              <View style={styles.form}>
                <AuthInput
                  placeholder="Email or Username"
                  value={identifier}
                  onChangeText={(text) => {
                    setIdentifier(text);
                    if (errors.identifier) {
                      setErrors((prev) => ({ ...prev, identifier: undefined }));
                    }
                    if (devNotice) setDevNotice(null);
                  }}
                  leftIcon="mail"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="username"
                  textContentType="username"
                  returnKeyType="next"
                  error={errors.identifier}
                />

                <AuthInput
                  placeholder="Password"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    if (errors.password) {
                      setErrors((prev) => ({ ...prev, password: undefined }));
                    }
                    if (devNotice) setDevNotice(null);
                  }}
                  leftIcon="lock"
                  isPassword
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                  error={errors.password}
                />

                <View style={styles.forgotRow}>
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel="Forgot Password"
                    onPress={() => router.push('/forgot-password')}
                    style={({ pressed }) => [styles.forgotButton, pressed && styles.pressed]}>
                    <Text style={styles.forgotText}>Forgot Password?</Text>
                  </Pressable>
                </View>

                {devNotice ? (
                  <View accessibilityRole="alert" style={styles.noticeBox}>
                    <Feather name="info" size={16} color={Colors.dark.accent} />
                    <Text style={styles.noticeText}>{devNotice}</Text>
                  </View>
                ) : null}

                <PrimaryButton
                  label="Login"
                  onPress={handleLogin}
                  gradientColors={[Colors.dark.primary, Colors.dark.accent]}
                  style={styles.submitButton}
                />
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.footerPrompt}>Don&apos;t have an account? </Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Create Account"
                  onPress={() => router.push('/register')}
                  hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
                  style={({ pressed }) => [styles.footerLinkButton, pressed && styles.pressed]}>
                  <Text style={styles.footerLink}>Create Account</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </AuthBackground>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardAvoiding: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'center',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.five,
  },
  contentWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  form: {
    width: '100%',
    gap: Spacing.three,
  },
  forgotRow: {
    width: '100%',
    alignItems: 'flex-end',
    marginTop: -Spacing.two,
  },
  forgotButton: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: Spacing.one,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.dark.accent,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    backgroundColor: 'rgba(40, 21, 72, 0.85)',
    borderColor: Colors.dark.accent,
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.three,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.dark.textSecondary,
  },
  submitButton: {
    marginTop: Spacing.one,
  },
  footerRow: {
    marginTop: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  footerPrompt: {
    fontSize: 14,
    color: Colors.dark.textSecondary,
  },
  footerLinkButton: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: Spacing.one,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.dark.accent,
  },
  pressed: {
    opacity: 0.72,
  },
});

