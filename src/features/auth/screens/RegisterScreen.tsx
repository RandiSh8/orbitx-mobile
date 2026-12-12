import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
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
  DateOfBirthPickerModal,
  formatDateOfBirth,
} from '@/features/auth/components/DateOfBirthPickerModal';
import { clearError, clearRegistrationNotice } from '@/features/auth/store/authSlice';
import { registerUser } from '@/features/auth/store/authThunks';
import {
  registerSchema,
  type RegisterFormValues,
} from '@/features/auth/validation/authSchemas';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

export function RegisterScreen() {
  const dispatch = useAppDispatch();
  const {
    registerLoading,
    error: authError,
    registrationNotice,
  } = useAppSelector((state) => state.auth);

  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      address: '',
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const selectedDateOfBirth = watch('dateOfBirth') ?? null;

  useEffect(() => {
    return () => {
      dispatch(clearError());
      dispatch(clearRegistrationNotice());
    };
  }, [dispatch]);

  const clearFeedback = () => {
    if (authError) dispatch(clearError());
    if (registrationNotice) dispatch(clearRegistrationNotice());
  };

  const onSubmit = (values: RegisterFormValues) => {
    if (registerLoading) return;
    dispatch(clearError());
    dispatch(clearRegistrationNotice());

    // confirmPassword is validated locally and never sent to DummyJSON
    dispatch(
      registerUser({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        address: values.address.trim(),
        username: values.username.trim(),
        email: values.email.trim(),
        dateOfBirth: values.dateOfBirth,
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
                compact
                onBackPress={() => router.replace('/')}
                backAccessibilityLabel="Back to Welcome"
                title="Create Account"
                subtitle="Join OrbitX and start exploring the universe"
              />

              <View style={styles.form}>
                <Controller
                  control={control}
                  name="firstName"
                  render={({ field: { onChange, value } }) => (
                    <AuthInput
                      placeholder="First Name"
                      value={value}
                      onChangeText={(text) => {
                        clearFeedback();
                        onChange(text);
                      }}
                      leftIcon="user"
                      autoCapitalize="words"
                      autoComplete="given-name"
                      textContentType="givenName"
                      returnKeyType="next"
                      disabled={registerLoading}
                      error={errors.firstName?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="lastName"
                  render={({ field: { onChange, value } }) => (
                    <AuthInput
                      placeholder="Last Name"
                      value={value}
                      onChangeText={(text) => {
                        clearFeedback();
                        onChange(text);
                      }}
                      leftIcon="user"
                      autoCapitalize="words"
                      autoComplete="family-name"
                      textContentType="familyName"
                      returnKeyType="next"
                      disabled={registerLoading}
                      error={errors.lastName?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="address"
                  render={({ field: { onChange, value } }) => (
                    <AuthInput
                      placeholder="Address"
                      value={value}
                      onChangeText={(text) => {
                        clearFeedback();
                        onChange(text);
                      }}
                      leftIcon="map-pin"
                      autoCapitalize="words"
                      autoComplete="street-address"
                      textContentType="fullStreetAddress"
                      returnKeyType="next"
                      disabled={registerLoading}
                      error={errors.address?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="username"
                  render={({ field: { onChange, value } }) => (
                    <AuthInput
                      placeholder="Username"
                      value={value}
                      onChangeText={(text) => {
                        clearFeedback();
                        onChange(text);
                      }}
                      leftIcon="at-sign"
                      autoCapitalize="none"
                      autoComplete="username"
                      textContentType="username"
                      returnKeyType="next"
                      disabled={registerLoading}
                      error={errors.username?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="email"
                  render={({ field: { onChange, value } }) => (
                    <AuthInput
                      placeholder="Email Address"
                      value={value}
                      onChangeText={(text) => {
                        clearFeedback();
                        onChange(text);
                      }}
                      leftIcon="mail"
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoComplete="email"
                      textContentType="emailAddress"
                      returnKeyType="next"
                      disabled={registerLoading}
                      error={errors.email?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="dateOfBirth"
                  render={({ field: { value } }) => (
                    <AuthInput
                      placeholder="Date of Birth"
                      value={value ? formatDateOfBirth(value) : ''}
                      leftIcon="calendar"
                      rightIcon="calendar"
                      onPress={() => setIsDatePickerVisible(true)}
                      disabled={registerLoading}
                      accessibilityLabel="Select Date of Birth"
                      error={errors.dateOfBirth?.message}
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
                        clearFeedback();
                        onChange(text);
                      }}
                      leftIcon="lock"
                      isPassword
                      autoComplete="new-password"
                      textContentType="newPassword"
                      returnKeyType="next"
                      disabled={registerLoading}
                      error={errors.password?.message}
                    />
                  )}
                />

                <Controller
                  control={control}
                  name="confirmPassword"
                  render={({ field: { onChange, value } }) => (
                    <AuthInput
                      placeholder="Confirm Password"
                      value={value}
                      onChangeText={(text) => {
                        clearFeedback();
                        onChange(text);
                      }}
                      leftIcon="lock"
                      isPassword
                      autoComplete="new-password"
                      textContentType="newPassword"
                      returnKeyType="done"
                      onSubmitEditing={() => {
                        void handleSubmit(onSubmit)();
                      }}
                      disabled={registerLoading}
                      error={errors.confirmPassword?.message}
                    />
                  )}
                />

                {authError ? (
                  <View accessibilityRole="alert" style={styles.errorBanner}>
                    <Feather name="alert-circle" size={16} color="#FF7A99" />
                    <Text style={styles.errorBannerText}>{authError}</Text>
                  </View>
                ) : null}

                {registrationNotice ? (
                  <View accessibilityRole="alert" style={styles.noticeBox}>
                    <View style={styles.noticeHeader}>
                      <Feather name="info" size={16} color={Colors.dark.accent} />
                      <Text style={styles.noticeText}>{registrationNotice}</Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.replace('/login')}
                      style={({ pressed }) => [
                        styles.continueLoginButton,
                        pressed && styles.pressed,
                      ]}>
                      <Text style={styles.continueLoginText}>Continue to Login</Text>
                    </Pressable>
                  </View>
                ) : null}

                <PrimaryButton
                  label="Create Account"
                  onPress={handleSubmit(onSubmit)}
                  loading={registerLoading}
                  disabled={registerLoading}
                  gradientColors={[Colors.dark.primary, Colors.dark.accent]}
                  style={styles.submitButton}
                />
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.footerPrompt}>Already have an account? </Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Login"
                  disabled={registerLoading}
                  onPress={() => router.push('/login')}
                  hitSlop={{ top: 8, bottom: 8, left: 4, right: 8 }}
                  style={({ pressed }) => [styles.footerLinkButton, pressed && styles.pressed]}>
                  <Text style={styles.footerLink}>Login</Text>
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        <DateOfBirthPickerModal
          visible={isDatePickerVisible}
          value={selectedDateOfBirth}
          onCancel={() => setIsDatePickerVisible(false)}
          onConfirm={(selectedDate) => {
            clearFeedback();
            setValue('dateOfBirth', selectedDate, {
              shouldValidate: true,
              shouldDirty: true,
            });
            setIsDatePickerVisible(false);
          }}
        />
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
    paddingBottom: Spacing.six,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: MaxContentWidth,
  },
  form: {
    width: '100%',
    gap: Spacing.two + 4,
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
  noticeBox: {
    gap: Spacing.three,
    backgroundColor: 'rgba(40, 21, 72, 0.9)',
    borderColor: Colors.dark.accent,
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.three,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.dark.textSecondary,
  },
  continueLoginButton: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.dark.accent,
    backgroundColor: 'rgba(146, 40, 245, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  continueLoginText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.dark.text,
  },
  submitButton: {
    marginTop: Spacing.two,
  },
  footerRow: {
    marginTop: Spacing.two + 4,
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

