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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const [devNotice, setDevNotice] = useState<string | null>(null);

  const handleSubmit = () => {
    setDevNotice(null);
    const trimmed = email.trim();

    if (!trimmed) {
      setError('Please enter your email address.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(undefined);
    setDevNotice(
      'Development placeholder: password reset emails are not connected yet. No email has been sent.'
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
                onBackPress={() => router.replace('/login')}
                backAccessibilityLabel="Back to Login"
                title="Forgot Password?"
                subtitle="Enter your email address and we'll send you a link to reset your password."
              />

              <View style={styles.form}>
                <AuthInput
                  placeholder="Email Address"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    if (error) setError(undefined);
                    if (devNotice) setDevNotice(null);
                  }}
                  leftIcon="mail"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit}
                  error={error}
                />

                {devNotice ? (
                  <View accessibilityRole="alert" style={styles.noticeBox}>
                    <Feather name="info" size={16} color={Colors.dark.accent} />
                    <Text style={styles.noticeText}>{devNotice}</Text>
                  </View>
                ) : null}

                <PrimaryButton
                  label="Send Reset Link"
                  onPress={handleSubmit}
                  gradientColors={[Colors.dark.primary, Colors.dark.accent]}
                  style={styles.submitButton}
                />
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.footerPrompt}>Back to </Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Login"
                  onPress={() => router.replace('/login')}
                  hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
                  style={({ pressed }) => [styles.footerLinkButton, pressed && styles.pressed]}>
                  <Text style={styles.footerLink}>Login</Text>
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
    gap: Spacing.three + 4,
    marginTop: Spacing.two,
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
    marginTop: Spacing.four,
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

