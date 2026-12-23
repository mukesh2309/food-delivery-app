import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

interface AppInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  isPassword?: boolean;
}

export function AppInput({
  label,
  error,
  isPassword = false,
  ...inputProps
}: AppInputProps) {
  const [isHidden, setIsHidden] = useState(isPassword);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputWrapper, Boolean(error) && styles.inputError]}>
        <TextInput
          style={styles.input}
          placeholderTextColor="#667085"
          secureTextEntry={isPassword ? isHidden : false}
          {...inputProps}
        />
        {isPassword ? (
          <Pressable
            style={styles.toggleButton}
            onPress={() => setIsHidden((prev) => !prev)}
            accessibilityLabel={isHidden ? 'Show password' : 'Hide password'}>
            <Ionicons
              name={isHidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color="#667085"
            />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#101828',
  },
  inputWrapper: {
    height: 52,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputError: {
    borderColor: '#B42318',
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 14,
    color: '#101828',
  },
  toggleButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 12,
    color: '#B42318',
  },
});
