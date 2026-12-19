import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
  Easing,
} from 'react-native-reanimated';

interface SkeletonLoaderProps {
  count?: number;
}

const SkeletonCardItem: React.FC = React.memo(() => {
  const shimmerOpacity = useSharedValue(0.42);

  useEffect(() => {
    shimmerOpacity.value = withRepeat(
      withTiming(0.95, {
        duration: 850,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );
    // Architect's Audit Check 3: Cancel UI-thread animation on unmount
    return () => {
      cancelAnimation(shimmerOpacity);
    };
  }, [shimmerOpacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: shimmerOpacity.value,
  }));

  return (
    <Animated.View style={[styles.card, animatedStyle]}>
      <View style={styles.topRow}>
        <View style={styles.badgeSkeleton} />
        <View style={styles.distanceSkeleton} />
      </View>
      <View style={styles.titleSkeleton} />
      <View style={styles.subtitleSkeleton} />
      <View style={styles.progressSkeleton} />
      <View style={styles.footerRow}>
        <View style={styles.etaSkeleton} />
        <View style={styles.btnGroup}>
          <View style={styles.btnSkeleton} />
          <View style={styles.btnSkeletonWide} />
        </View>
      </View>
    </Animated.View>
  );
});

/**
 * Komponen: SkeletonLoader (Milestone 4 / Sub-CPMK 10)
 * Menggunakan react-native-reanimated (UI-thread shimmer animation 60 FPS)
 */
export const SkeletonLoader: React.FC<SkeletonLoaderProps> = React.memo(({ count = 3 }) => {
  return (
    <View style={styles.container}>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCardItem key={`skeleton-card-${index}`} />
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  badgeSkeleton: {
    width: 110,
    height: 20,
    borderRadius: 6,
    backgroundColor: '#FECACA',
  },
  distanceSkeleton: {
    width: 68,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
  },
  titleSkeleton: {
    width: '72%',
    height: 18,
    borderRadius: 6,
    backgroundColor: '#E2E8F0',
    marginBottom: 8,
  },
  subtitleSkeleton: {
    width: '90%',
    height: 12,
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
    marginBottom: 12,
  },
  progressSkeleton: {
    width: '100%',
    height: 36,
    borderRadius: 10,
    backgroundColor: '#FFF1F2',
    marginBottom: 12,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
  },
  etaSkeleton: {
    width: 85,
    height: 24,
    borderRadius: 6,
    backgroundColor: '#DCFCE7',
  },
  btnGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  btnSkeleton: {
    width: 74,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
  },
  btnSkeletonWide: {
    width: 96,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FCA5A5',
  },
});
