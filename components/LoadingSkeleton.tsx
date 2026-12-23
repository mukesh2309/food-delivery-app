import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Colors, Shadows } from '@/lib/theme';

interface LoadingSkeletonProps {
  count?: number;
}

export function LoadingSkeleton({ count = 3 }: LoadingSkeletonProps) {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(1, { duration: 850 }), -1, true);
  }, [opacity]);

  const pulseStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, index) => (
        <Animated.View
          key={index}
          style={[styles.card, Shadows.card, pulseStyle]}>
          <View style={styles.imagePlaceholder} />
          <View style={styles.body}>
            <View style={styles.row}>
              <View style={styles.titleBar} />
              <View style={styles.pillPlaceholder} />
            </View>
            <View style={styles.metaBar} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 14,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 20,
    overflow: 'hidden',
  },
  imagePlaceholder: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: Colors.surface,
  },
  body: {
    padding: 14,
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleBar: {
    height: 16,
    width: '58%',
    borderRadius: 8,
    backgroundColor: Colors.surface,
  },
  pillPlaceholder: {
    height: 24,
    width: 52,
    borderRadius: 999,
    backgroundColor: Colors.surface,
  },
  metaBar: {
    height: 12,
    width: '42%',
    borderRadius: 8,
    backgroundColor: Colors.surface,
  },
});
