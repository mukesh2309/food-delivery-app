import { StyleSheet, View } from 'react-native';

interface LoadingSkeletonProps {
  count?: number;
}

export function LoadingSkeleton({ count = 3 }: LoadingSkeletonProps) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.card}>
          <View style={styles.imagePlaceholder} />
          <View style={styles.row}>
            <View style={styles.titleBar} />
            <View style={styles.pillPlaceholder} />
          </View>
          <View style={styles.metaBar} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EAECF0',
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  imagePlaceholder: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    backgroundColor: '#F2F4F7',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleBar: {
    height: 16,
    width: '60%',
    borderRadius: 8,
    backgroundColor: '#F2F4F7',
  },
  pillPlaceholder: {
    height: 24,
    width: 48,
    borderRadius: 999,
    backgroundColor: '#F2F4F7',
  },
  metaBar: {
    height: 12,
    width: '45%',
    borderRadius: 8,
    backgroundColor: '#F2F4F7',
  },
});
