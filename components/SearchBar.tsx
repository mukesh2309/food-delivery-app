import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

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
      <Pressable style={styles.container} onPress={onPress}>
        <Ionicons name="search-outline" size={20} color="#667085" />
        <Text style={styles.placeholder} numberOfLines={1}>
          {placeholder}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.container}>
      <Ionicons name="search-outline" size={20} color="#667085" />
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#667085"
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
    height: 52,
    minHeight: 44,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  placeholder: {
    flex: 1,
    fontSize: 14,
    color: '#667085',
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: '#101828',
    height: '100%',
  },
});
