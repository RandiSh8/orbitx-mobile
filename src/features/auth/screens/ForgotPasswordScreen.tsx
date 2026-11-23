import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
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
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/features/auth/validation/authSchemas';

export function ForgotPasswordScreen() {
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = () => {
    setDemoNotice(
      'Demo mode notice: DummyJSON does not provide a password-reset email service. No reset email has been sent.'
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
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, value } }) => (
                    <AuthInput
                      placeholder="Email Address"
                      value={value}
                      onChangeText={(text) => {
                        if (demoNotice) setDemoNotice(null);
                        onChange(text);
                      }}
                      leftIcon="mail"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      textContentType="emailAddress"
                      returnKeyType="done"
                      onSubmitEditing={() => {
                        void handleSubmit(onSubmit)();
                      }}
                      error={errors.email?.message}
                    />
                  )}
                />

                {demoNotice ? (
                  <View accessibilityRole="alert" style={styles.noticeBox}>
                    <Feather name="info" size={16} color={Colors.dark.accent} />
                    <Text style={styles.noticeText}>{demoNotice}</Text>
                  </View>
                ) : null}

                <PrimaryButton
                  label="Send Reset Link"
                  onPress={handleSubmit(onSubmit)}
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

