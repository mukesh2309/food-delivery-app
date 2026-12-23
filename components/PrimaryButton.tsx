import { LinearGradient } from 'expo-linear-gradient';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Colors, Gradients, Shadows } from '@/lib/theme';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export function PrimaryButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
}: PrimaryButtonProps) {
  const isDisabled = disabled || loading;
  const isPrimaryActive = variant === 'primary' && !isDisabled;

  return (
    <AnimatedPressable
      onPress={onPress}
      disabled={isDisabled}
      scaleTo={0.97}
      style={[
        styles.wrapper,
        isPrimaryActive ? Shadows.brand : Shadows.subtle,
        style,
      ]}>
      {isPrimaryActive ? (
        <LinearGradient
          colors={[...Gradients.brand]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.base}>
          <Text style={styles.primaryText}>{title}</Text>
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.base,
            variant === 'secondary' && !isDisabled
              ? styles.secondary
              : styles.disabled,
          ]}>
          {loading ? (
            <ActivityIndicator
              color={variant === 'primary' ? Colors.primary : Colors.text}
            />
          ) : (
            <Text
              style={[
                styles.textBase,
                variant === 'secondary' && !isDisabled
                  ? styles.secondaryText
                  : styles.disabledText,
              ]}>
              {title}
            </Text>
          )}
        </View>
      )}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 14,
  },
  base: {
    width: '100%',
    height: 52,
    minHeight: 44,
    borderRadius: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    backgroundColor: Colors.card,
  },
  disabled: {
    backgroundColor: Colors.surface,
  },
  textBase: {
    fontSize: 15,
    fontWeight: '700',
  },
  primaryText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  secondaryText: {
    color: Colors.text,
  },
  disabledText: {
    color: Colors.muted,
  },
});
