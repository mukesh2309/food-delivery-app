import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text } from 'react-native';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Colors, Gradients, Shadows } from '@/lib/theme';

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
  if (selected) {
    return (
      <AnimatedPressable
        onPress={onPress}
        scaleTo={0.95}
        style={[styles.chipShadow, Shadows.brand]}>
        <LinearGradient
          colors={[...Gradients.brand]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.chip}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.image}
              contentFit="cover"
            />
          ) : null}
          <Text style={styles.labelSelected}>{label}</Text>
        </LinearGradient>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      onPress={onPress}
      scaleTo={0.95}
      style={[styles.chip, styles.chipUnselected, Shadows.subtle]}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          contentFit="cover"
        />
      ) : null}
      <Text style={styles.labelUnselected}>{label}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  chipShadow: {
    borderRadius: 999,
  },
  chip: {
    minHeight: 44,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chipUnselected: {
    backgroundColor: Colors.card,
  },
  image: {
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: Colors.surface,
  },
  labelSelected: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  labelUnselected: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
  },
});
