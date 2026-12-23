import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text } from 'react-native';

interface CategoryChipProps {
  label: string;
  imageUrl?: string | null;
  selected: boolean;
  onPress: () => void;
}

export function CategoryChip({
  label,
  imageUrl,
  selected,
  onPress,
}: CategoryChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        selected ? styles.chipSelected : styles.chipUnselected,
      ]}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          contentFit="cover"
        />
      ) : null}
      <Text
        style={[
          styles.label,
          selected ? styles.labelSelected : styles.labelUnselected,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  chipUnselected: {
    backgroundColor: '#F9FAFB',
    borderColor: '#EAECF0',
  },
  image: {
    width: 24,
    height: 24,
    borderRadius: 999,
    backgroundColor: '#EAECF0',
  },
  label: {
    fontSize: 14,
  },
  labelSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  labelUnselected: {
    color: '#101828',
    fontWeight: '400',
  },
});
