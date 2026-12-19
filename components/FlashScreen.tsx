import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { colors } from '../constants/theme';
import { BrandLogo } from './BrandLogo';

const { width, height } = Dimensions.get('window');

interface FlashScreenProps {
  dataReady: boolean;
  onFinish?: () => void;
}

const STATUS_MESSAGES = [
  'Initializing studio engine',
  'Loading members & plans',
  'Syncing revenue metrics',
  'Ready to train',
];

export function FlashScreen({ dataReady, onFinish }: FlashScreenProps) {
  const [minElapsed, setMinElapsed] = useState(false);
  const [statusIndex, setStatusIndex] = useState(0);
  const finishedRef = useRef(false);

  const [logoScale] = useState(() => new Animated.Value(0.62));
  const [logoOpacity] = useState(() => new Animated.Value(0));
  const [wordmarkOpacity] = useState(() => new Animated.Value(0));
  const [wordmarkY] = useState(() => new Animated.Value(20));
  const [taglineOpacity] = useState(() => new Animated.Value(0));
  const [progressAnim] = useState(() => new Animated.Value(0));
  const [pulseRing1] = useState(() => new Animated.Value(0));
  const [pulseRing2] = useState(() => new Animated.Value(0));
  const [exitOpacity] = useState(() => new Animated.Value(1));
  const [exitScale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    // Emblem spring entrance
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 65,
        useNativeDriver: true,
      }),
    ]).start();

    // Wordmark reveal
    Animated.sequence([
      Animated.delay(260),
      Animated.parallel([
        Animated.timing(wordmarkOpacity, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(wordmarkY, {
          toValue: 0,
          duration: 480,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start();

    // Tagline reveal
    Animated.sequence([
      Animated.delay(540),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 460,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    // Progress bar sweep (non-native width interpolation)
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 2150,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
      useNativeDriver: false,
    }).start();

    // Concentric expanding energy rings
    const ringLoop1 = Animated.loop(
      Animated.timing(pulseRing1, {
        toValue: 1,
        duration: 2200,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      })
    );
    const ringLoop2 = Animated.loop(
      Animated.sequence([
        Animated.delay(700),
        Animated.timing(pulseRing2, {
          toValue: 1,
          duration: 2200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ])
    );
    ringLoop1.start();
    ringLoop2.start();

    const t1 = setTimeout(() => setStatusIndex(1), 580);
    const t2 = setTimeout(() => setStatusIndex(2), 1180);
    const t3 = setTimeout(() => setStatusIndex(3), 1820);
    const minTimer = setTimeout(() => setMinElapsed(true), 2300);

    return () => {
      ringLoop1.stop();
      ringLoop2.stop();
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(minTimer);
    };
  }, [logoOpacity, logoScale, progressAnim, pulseRing1, pulseRing2, taglineOpacity, wordmarkOpacity, wordmarkY]);

  useEffect(() => {
    if (dataReady && minElapsed && !finishedRef.current) {
      finishedRef.current = true;
      Animated.parallel([
        Animated.timing(exitOpacity, {
          toValue: 0,
          duration: 420,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(exitScale, {
          toValue: 1.06,
          duration: 420,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => {
        onFinish?.();
      });
    }
  }, [dataReady, exitOpacity, exitScale, minElapsed, onFinish]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const ring1Scale = pulseRing1.interpolate({ inputRange: [0, 1], outputRange: [0.85, 2.25] });
  const ring1Opacity = pulseRing1.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.45, 0] });
  const ring2Scale = pulseRing2.interpolate({ inputRange: [0, 1], outputRange: [0.85, 2.45] });
  const ring2Opacity = pulseRing2.interpolate({ inputRange: [0, 0.25, 1], outputRange: [0, 0.35, 0] });

  return (
    <Animated.View
      style={[
        styles.overlay,
        {
          opacity: exitOpacity,
          transform: [{ scale: exitScale }],
        },
      ]}
    >
      {/* Ambient radial glow backdrop */}
      <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
        <Defs>
          <RadialGradient id="voltGlow" cx="50%" cy="44%" rx="60%" ry="42%">
            <Stop offset="0%" stopColor="#C8F542" stopOpacity="0.18" />
            <Stop offset="48%" stopColor="#22C55E" stopOpacity="0.06" />
            <Stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="topGlow" cx="85%" cy="10%" rx="45%" ry="30%">
            <Stop offset="0%" stopColor="#38BDF8" stopOpacity="0.09" />
            <Stop offset="100%" stopColor="#09090B" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx={width / 2} cy={height * 0.44} r={Math.max(width, height) * 0.6} fill="url(#voltGlow)" />
        <Circle cx={width * 0.85} cy={height * 0.1} r={width * 0.5} fill="url(#topGlow)" />
      </Svg>

      {/* Center hero composition */}
      <View style={styles.center}>
        <View style={styles.emblemStage}>
          <Animated.View
            style={[
              styles.pulseRing,
              { opacity: ring1Opacity, transform: [{ scale: ring1Scale }] },
            ]}
          />
          <Animated.View
            style={[
              styles.pulseRing,
              { opacity: ring2Opacity, transform: [{ scale: ring2Scale }] },
            ]}
          />
          <Animated.View
            style={[
              styles.logoGlowWrap,
              { opacity: logoOpacity, transform: [{ scale: logoScale }] },
            ]}
          >
            <BrandLogo size={96} withFrame />
          </Animated.View>
        </View>

        <Animated.View
          style={[
            styles.wordmarkRow,
            { opacity: wordmarkOpacity, transform: [{ translateY: wordmarkY }] },
          ]}
        >
          <Text style={styles.brandMain}>GYM</Text>
          <Text style={styles.brandAccent}>FLOW</Text>
        </Animated.View>

        <Animated.View style={[styles.taglineWrap, { opacity: taglineOpacity }]}>
          <View style={styles.pill}>
            <View style={styles.liveDot} />
            <Text style={styles.pillText}>SMART STUDIO OS</Text>
          </View>
          <Text style={styles.tagline}>Powering Modern Fitness Management</Text>
        </Animated.View>
      </View>

      {/* Bottom progress loader */}
      <View style={styles.bottom}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <View style={styles.statusRow}>
          <Text style={styles.statusText}>{STATUS_MESSAGES[statusIndex]}</Text>
          <Text style={styles.versionText}>v1.0</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.bg,
    zIndex: 999,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingVertical: 56,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemStage: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 26,
  },
  pulseRing: {
    position: 'absolute',
    width: 108,
    height: 108,
    borderRadius: 34,
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  logoGlowWrap: {
    shadowColor: '#C8F542',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.48,
    shadowRadius: 28,
    elevation: 18,
  },
  wordmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMain: {
    color: colors.text,
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: 3,
  },
  brandAccent: {
    color: colors.primary,
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: 3,
  },
  taglineWrap: {
    alignItems: 'center',
    marginTop: 14,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(200, 245, 66, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(200, 245, 66, 0.25)',
    marginBottom: 12,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  pillText: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  tagline: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  bottom: {
    width: '100%',
    maxWidth: 280,
  },
  progressTrack: {
    width: '100%',
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#1E1E28',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: colors.primary,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  statusText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  versionText: {
    color: colors.dim,
    fontSize: 11,
    fontWeight: '700',
  },
});
