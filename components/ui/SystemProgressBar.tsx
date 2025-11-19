import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface SystemProgressBarProps {
  progress: number; // 0-100
  current: number;
  total: number;
  label?: string;
  color?: string;
  showGlow?: boolean;
}

export function SystemProgressBar({
  progress,
  current,
  total,
  label,
  color,
  showGlow = true,
}: SystemProgressBarProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'dark'];
  const progressValue = useSharedValue(0);

  useEffect(() => {
    progressValue.value = withTiming(Math.min(progress, 100), {
      duration: 800,
    });
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: `${progressValue.value}%`,
    };
  });

  const glowStyle = useAnimatedStyle(() => {
    if (!showGlow) return {};
    const opacity = interpolate(progressValue.value, [0, 100], [0.3, 0.8]);
    return {
      shadowOpacity: opacity,
    };
  });

  const progressColor = color || colors.xp;

  return (
    <View style={styles.container}>
      {label && (
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
          <Text style={[styles.value, { color: progressColor }]}>
            {current.toLocaleString()} / {total.toLocaleString()}
          </Text>
        </View>
      )}
      <View
        style={[
          styles.progressBarBg,
          {
            backgroundColor: colors.progressBg || '#1A1A1A',
            borderColor: colors.tint + '40',
          },
        ]}
      >
        <Animated.View
          style={[
            styles.progressBarFill,
            animatedStyle,
            glowStyle,
            {
              backgroundColor: progressColor,
              shadowColor: progressColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    opacity: 0.8,
  },
  value: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  progressBarBg: {
    height: 20,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 12,
    elevation: 4,
  },
});

