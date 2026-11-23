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
import {
  DateOfBirthPickerModal,
  formatDateOfBirth,
} from '@/features/auth/components/DateOfBirthPickerModal';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegisterErrors {
  firstName?: string;
  lastName?: string;
  address?: string;
  email?: string;
  dateOfBirth?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [devNotice, setDevNotice] = useState<string | null>(null);

  const clearFieldError = (field: keyof RegisterErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (devNotice) {
      setDevNotice(null);
    }
  };

  const validate = (): boolean => {
    const nextErrors: RegisterErrors = {};
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (!firstName.trim()) {
      nextErrors.firstName = 'First name is required.';
    }
    if (!lastName.trim()) {
      nextErrors.lastName = 'Last name is required.';
    }
    if (!address.trim()) {
      nextErrors.address = 'Address is required.';
    }
    if (!email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!dateOfBirth) {
      nextErrors.dateOfBirth = 'Please select your date of birth.';
    } else if (dateOfBirth > today) {
      nextErrors.dateOfBirth = 'Date of birth cannot be in the future.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = () => {
    setDevNotice(null);
    if (!validate()) {
      return;
    }

    setDevNotice(
      'UI preview only: account creation is not connected yet. Registration will be integrated in the next milestone.'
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
                <AuthInput
                  placeholder="First Name"
                  value={firstName}
                  onChangeText={(text) => {
                    setFirstName(text);
                    clearFieldError('firstName');
                  }}
                  leftIcon="user"
                  autoCapitalize="words"
                  autoComplete="given-name"
                  textContentType="givenName"
                  returnKeyType="next"
                  error={errors.firstName}
                />

                <AuthInput
                  placeholder="Last Name"
                  value={lastName}
                  onChangeText={(text) => {
                    setLastName(text);
                    clearFieldError('lastName');
                  }}
                  leftIcon="user"
                  autoCapitalize="words"
                  autoComplete="family-name"
                  textContentType="familyName"
                  returnKeyType="next"
                  error={errors.lastName}
                />

                <AuthInput
                  placeholder="Address"
                  value={address}
                  onChangeText={(text) => {
                    setAddress(text);
                    clearFieldError('address');
                  }}
                  leftIcon="map-pin"
                  autoCapitalize="words"
                  autoComplete="street-address"
                  textContentType="fullStreetAddress"
                  returnKeyType="next"
                  error={errors.address}
                />

                <AuthInput
                  placeholder="Email Address"
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text);
                    clearFieldError('email');
                  }}
                  leftIcon="mail"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  textContentType="emailAddress"
                  returnKeyType="next"
                  error={errors.email}
                />

                <AuthInput
                  placeholder="Date of Birth"
                  value={dateOfBirth ? formatDateOfBirth(dateOfBirth) : ''}
                  leftIcon="calendar"
                  rightIcon="calendar"
                  onPress={() => setIsDatePickerVisible(true)}
                  accessibilityLabel="Select Date of Birth"
                  error={errors.dateOfBirth}
                />

                <AuthInput
                  placeholder="Password"
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text);
                    clearFieldError('password');
                  }}
                  leftIcon="lock"
                  isPassword
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                  error={errors.password}
                />

                <AuthInput
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    clearFieldError('confirmPassword');
                  }}
                  leftIcon="lock"
                  isPassword
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                  onSubmitEditing={handleRegister}
                  error={errors.confirmPassword}
                />

                {devNotice ? (
                  <View accessibilityRole="alert" style={styles.noticeBox}>
                    <Feather name="info" size={16} color={Colors.dark.accent} />
                    <Text style={styles.noticeText}>{devNotice}</Text>
                  </View>
                ) : null}

                <PrimaryButton
                  label="Create Account"
                  onPress={handleRegister}
                  gradientColors={[Colors.dark.primary, Colors.dark.accent]}
                  style={styles.submitButton}
                />
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.footerPrompt}>Already have an account? </Text>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel="Login"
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
          value={dateOfBirth}
          onCancel={() => setIsDatePickerVisible(false)}
          onConfirm={(selectedDate) => {
            setDateOfBirth(selectedDate);
            setIsDatePickerVisible(false);
            clearFieldError('dateOfBirth');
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

