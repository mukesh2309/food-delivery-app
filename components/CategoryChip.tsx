import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import { AnimatedPressable } from '@/components/AnimatedPressable';
import { Colors, Gradients, Shadows } from '@/lib/theme';

interface CategoryChipProps {
  label: string;
  imageUrl?: string | null;
  selected: boolean;
  onPress: () => void;
  variant?: 'pill' | 'tile';
}

export function CategoryChip({
  label,
  imageUrl,
  selected,
  onPress,
  variant = 'pill',
}: CategoryChipProps) {
  if (variant === 'tile') {
    return (
      <AnimatedPressable
        onPress={onPress}
        scaleTo={0.93}
        style={styles.tileWrap}>
        {selected ? (
          <LinearGradient
            colors={[...Gradients.brand]}
            style={[styles.tileRing, Shadows.brand]}>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={styles.tileImage}
                contentFit="cover"
              />
            ) : (
              <View style={styles.tileAllInner}>
                <Ionicons name="restaurant" size={24} color="#FFFFFF" />
              </View>
            )}
          </LinearGradient>
        ) : (
          <View style={[styles.tileCard, Shadows.subtle]}>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={styles.tileImage}
                contentFit="cover"
              />
            ) : (
              <View style={styles.tileAllDefault}>
                <Ionicons name="grid" size={22} color={Colors.primary} />
              </View>
            )}
          </View>
        )}

        <Text
          style={[styles.tileLabel, selected && styles.tileLabelSelected]}
          numberOfLines={1}>
          {label}
        </Text>
      </AnimatedPressable>
    );
  }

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
    minHeight: 42,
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
    width: 26,
    height: 26,
    borderRadius: 999,
    backgroundColor: Colors.surface,
  },
  labelSelected: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  labelUnselected: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '600',
  },
  tileWrap: {
    width: 76,
    alignItems: 'center',
    gap: 8,
  },
  tileRing: {
    width: 68,
    height: 68,
    borderRadius: 999,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileCard: {
    width: 68,
    height: 68,
    borderRadius: 999,
    padding: 3,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: Colors.surface,
  },
  tileAllInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileAllDefault: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.muted,
    textAlign: 'center',
  },
  tileLabelSelected: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
});
