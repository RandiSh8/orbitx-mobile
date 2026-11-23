import { Feather } from '@expo/vector-icons';
import { useState, type ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

export type FeatherIconName = ComponentProps<typeof Feather>['name'];

export interface AuthInputProps {
  placeholder: string;
  value: string;
  onChangeText?: (text: string) => void;
  leftIcon: FeatherIconName;
  rightIcon?: FeatherIconName;
  onRightIconPress?: () => void;
  rightIconAccessibilityLabel?: string;
  /** Enables built-in show/hide toggle for password inputs. */
  isPassword?: boolean;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: TextInputProps['autoCapitalize'];
  autoComplete?: TextInputProps['autoComplete'];
  textContentType?: TextInputProps['textContentType'];
  returnKeyType?: TextInputProps['returnKeyType'];
  onSubmitEditing?: TextInputProps['onSubmitEditing'];
  error?: string;
  disabled?: boolean;
  /** When provided, renders as a pressable picker field (e.g., Date of Birth). */
  onPress?: () => void;
  accessibilityLabel?: string;
  containerStyle?: StyleProp<ViewStyle>;
}

const ERROR_COLOR = '#FF7A99';

export function AuthInput({
  placeholder,
  value,
  onChangeText,
  leftIcon,
  rightIcon,
  onRightIconPress,
  rightIconAccessibilityLabel,
  isPassword = false,
  secureTextEntry,
  keyboardType,
  autoCapitalize = 'none',
  autoComplete,
  textContentType,
  returnKeyType,
  onSubmitEditing,
  error,
  disabled = false,
  onPress,
  accessibilityLabel,
  containerStyle,
}: AuthInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const shouldHideText = isPassword ? !isPasswordVisible : Boolean(secureTextEntry);

  const borderColor = error
    ? ERROR_COLOR
    : isFocused
      ? Colors.dark.accent
      : Colors.dark.border;

  const fieldStyles = [
    styles.fieldContainer,
    { borderColor },
    disabled && styles.disabledField,
  ];

  const renderTrailingControl = () => {
    if (isPassword) {
      return (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
          disabled={disabled}
          onPress={() => setIsPasswordVisible((prev) => !prev)}
          style={({ pressed }) => [styles.trailingButton, pressed && styles.pressedIcon]}>
          <Feather
            name={isPasswordVisible ? 'eye' : 'eye-off'}
            size={20}
            color={Colors.dark.textSecondary}
          />
        </Pressable>
      );
    }

    if (rightIcon) {
      if (onRightIconPress) {
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={rightIconAccessibilityLabel ?? placeholder}
            disabled={disabled}
            onPress={onRightIconPress}
            style={({ pressed }) => [styles.trailingButton, pressed && styles.pressedIcon]}>
            <Feather name={rightIcon} size={20} color={Colors.dark.textSecondary} />
          </Pressable>
        );
      }

      return (
        <View style={styles.trailingIconStatic} pointerEvents="none">
          <Feather name={rightIcon} size={20} color={Colors.dark.textSecondary} />
        </View>
      );
    }

    return null;
  };

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={accessibilityLabel ?? placeholder}
          accessibilityState={{ disabled }}
          disabled={disabled}
          onPress={onPress}
          style={({ pressed }) => [fieldStyles, pressed && !disabled && styles.pressedField]}>
          <View style={styles.leadingIcon}>
            <Feather name={leftIcon} size={20} color={Colors.dark.textSecondary} />
          </View>
          <Text
            numberOfLines={1}
            style={[styles.pickerText, !value && styles.placeholderText]}>
            {value || placeholder}
          </Text>
          {renderTrailingControl()}
        </Pressable>
      ) : (
        <View style={fieldStyles}>
          <View style={styles.leadingIcon}>
            <Feather
              name={leftIcon}
              size={20}
              color={isFocused ? Colors.dark.text : Colors.dark.textSecondary}
            />
          </View>
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor="rgba(215, 204, 234, 0.72)"
            secureTextEntry={shouldHideText}
            keyboardType={keyboardType}
            autoCapitalize={autoCapitalize}
            autoCorrect={false}
            autoComplete={autoComplete}
            textContentType={textContentType}
            returnKeyType={returnKeyType}
            onSubmitEditing={onSubmitEditing}
            editable={!disabled}
            accessibilityLabel={accessibilityLabel ?? placeholder}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            selectionColor={Colors.dark.accent}
            style={styles.input}
          />
          {renderTrailingControl()}
        </View>
      )}

      {error ? (
        <Text accessibilityRole="alert" style={styles.errorText}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  fieldContainer: {
    width: '100%',
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1.25,
    backgroundColor: 'rgba(22, 10, 53, 0.72)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.three,
    paddingRight: Spacing.one,
  },
  leadingIcon: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.two + 4,
  },
  input: {
    flex: 1,
    minHeight: 48,
    fontSize: 15,
    color: Colors.dark.text,
    paddingVertical: Spacing.two,
    paddingRight: Spacing.two,
  },
  pickerText: {
    flex: 1,
    fontSize: 15,
    color: Colors.dark.text,
    paddingVertical: Spacing.two,
    paddingRight: Spacing.two,
  },
  placeholderText: {
    color: 'rgba(215, 204, 234, 0.72)',
  },
  trailingButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trailingIconStatic: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressedField: {
    opacity: 0.85,
  },
  pressedIcon: {
    opacity: 0.65,
  },
  disabledField: {
    opacity: 0.5,
  },
  errorText: {
    marginTop: 5,
    marginLeft: Spacing.one,
    fontSize: 12,
    lineHeight: 16,
    color: ERROR_COLOR,
  },
});

