import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect } from 'react';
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
import { clearError } from '@/features/auth/store/authSlice';
import { loginUser } from '@/features/auth/store/authThunks';
import { loginSchema, type LoginFormValues } from '@/features/auth/validation/authSchemas';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export function LoginScreen() {
  const dispatch = useAppDispatch();
  const { loading, error: authError } = useAppSelector((state) => state.auth);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const onSubmit = (values: LoginFormValues) => {
    if (loading) return;
    dispatch(clearError());
    dispatch(
      loginUser({
        email: values.email.trim(),
        password: values.password,
      })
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
                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, value } }) => (
                    <AuthInput
                      placeholder="Email Address"
                      value={value}
                      onChangeText={(text) => {
                        if (authError) dispatch(clearError());
                        onChange(text);
                      }}
                      leftIcon="mail"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      textContentType="emailAddress"
                      returnKeyType="next"
                      disabled={loading}
                      error={errors.email?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="password"
                  render={({ field: { onChange, value } }) => (
                    <AuthInput
                      placeholder="Password"
                      value={value}
                      onChangeText={(text) => {
                        if (authError) dispatch(clearError());
                        onChange(text);
                      }}
                      leftIcon="lock"
                      isPassword
                      autoComplete="password"
                      textContentType="password"
                      returnKeyType="done"
                      onSubmitEditing={() => {
                        void handleSubmit(onSubmit)();
                      }}
                      disabled={loading}
                      error={errors.password?.message}
                    />
                  )}
                />

                <View style={styles.forgotRow}>
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel="Forgot Password"
                    disabled={loading}
                    onPress={() => router.push('/forgot-password')}
                    style={({ pressed }) => [styles.forgotButton, pressed && styles.pressed]}>
                    <Text style={styles.forgotText}>Forgot Password?</Text>
                  </Pressable>
                </View>

                {authError ? (
                  <View accessibilityRole="alert" style={styles.errorBanner}>
                    <Feather name="alert-circle" size={16} color="#FF7A99" />
                    <Text style={styles.errorBannerText}>{authError}</Text>
                  </View>
                ) : null}

                <PrimaryButton
                  label="Login"
                  onPress={handleSubmit(onSubmit)}
                  loading={loading}
                  disabled={loading}
                  gradientColors={[Colors.dark.primary, Colors.dark.accent]}
                  style={styles.submitButton}
                />
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.footerPrompt}>Don&apos;t have an account? </Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Create Account"
                  disabled={loading}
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
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
    backgroundColor: 'rgba(65, 16, 44, 0.85)',
    borderColor: '#FF7A99',
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.three,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: '#FFD6E0',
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

