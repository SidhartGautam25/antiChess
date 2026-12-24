import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { COLORS } from '../../constants/colors';

interface LaunchSplashProps {
  onReadyToReveal: () => void;
  onFinish: () => void;
}

const PROGRESS_DURATION_MS = 1100;
const FADE_OUT_DURATION_MS = 280;
const BAR_WIDTH = 220;

export default function LaunchSplash({ onReadyToReveal, onFinish }: LaunchSplashProps) {
  const progress = useSharedValue(0);
  const opacity = useSharedValue(1);
  const logoScale = useSharedValue(0.92);
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    logoScale.value = withTiming(1, {
      duration: 420,
      easing: Easing.out(Easing.cubic),
    });

    progress.value = withTiming(1, {
      duration: PROGRESS_DURATION_MS,
      easing: Easing.inOut(Easing.cubic),
    });

    opacity.value = withDelay(
      PROGRESS_DURATION_MS + 120,
      withTiming(
        0,
        { duration: FADE_OUT_DURATION_MS, easing: Easing.out(Easing.quad) },
        (finished) => {
          'worklet';
          if (finished) {
            scheduleOnRN(onFinish);
          }
        }
      )
    );

    const start = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const ratio = Math.min(1, elapsed / PROGRESS_DURATION_MS);
      setPercent(Math.round(ratio * 100));
      if (ratio >= 1) clearInterval(timer);
    }, 50);

    return () => clearInterval(timer);
  }, [logoScale, opacity, onFinish, progress]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
  }));

  const barFillStyle = useAnimatedStyle(() => ({
    width: progress.value * BAR_WIDTH,
  }));

  return (
    <Animated.View
      style={[styles.overlay, containerStyle]}
      onLayout={onReadyToReveal}
      pointerEvents="auto"
    >
      <View style={styles.centerContent}>
        <Animated.View style={[styles.logoRing, logoStyle]}>
          <Image
            source={require('../../../assets/images/splash-icon.png')}
            style={styles.logoImage}
            contentFit="contain"
          />
        </Animated.View>

        <Text style={styles.title}>NUMMO</Text>
        <Text style={styles.tagline}>8×8 NUMBER-GRID TACTICAL CHESS</Text>

        <View style={styles.loaderSection}>
          <View style={styles.barTrack}>
            <Animated.View style={[styles.barFill, barFillStyle]} />
          </View>
          <Text style={styles.loadingLabel}>
            {percent < 100 ? `LOADING ${percent}%` : 'READY'}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 9999,
  },
  centerContent: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 2,
    borderColor: COLORS.accentAmber,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: COLORS.accentAmber,
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  logoImage: {
    width: 78,
    height: 78,
  },
  title: {
    fontSize: 34,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: 6,
  },
  tagline: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.accentBlue,
    letterSpacing: 2,
    marginTop: 6,
    marginBottom: 40,
  },
  loaderSection: {
    alignItems: 'center',
    width: BAR_WIDTH,
  },
  barTrack: {
    width: BAR_WIDTH,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.surfaceSecondary,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: COLORS.accentAmber,
  },
  loadingLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textMuted,
    letterSpacing: 2,
    marginTop: 12,
  },
});
