import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Colors, Shadows } from '@/lib/theme';

interface SearchBarProps {
  placeholder?: string;
  onPress?: () => void;
  value?: string;
  onChangeText?: (text: string) => void;
  autoFocus?: boolean;
}

export function SearchBar({
  placeholder = 'Search restaurants and dishes',
  onPress,
  value,
  onChangeText,
  autoFocus = false,
}: SearchBarProps) {
  if (onPress) {
    return (
      <AnimatedPressable
        style={[styles.container, Shadows.subtle]}
        onPress={onPress}
        scaleTo={0.98}>
        <View style={styles.iconPill}>
          <Ionicons name="search" size={18} color={Colors.primary} />
        </View>
        <Text style={styles.placeholder} numberOfLines={1}>
          {placeholder}
        </Text>
        <Ionicons name="options-outline" size={18} color={Colors.muted} />
      </AnimatedPressable>
    );
  }

  return (
    <View style={[styles.container, Shadows.subtle]}>
      <View style={styles.iconPill}>
        <Ionicons name="search" size={18} color={Colors.primary} />
      </View>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor={Colors.muted}
        value={value}
        onChangeText={onChangeText}
        autoFocus={autoFocus}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 54,
    minHeight: 44,
    backgroundColor: Colors.card,
    borderRadius: 16,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconPill: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    flex: 1,
    fontSize: 14,
    color: Colors.muted,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    height: '100%',
  },
});
