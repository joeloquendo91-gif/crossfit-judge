import React, { useEffect, useRef } from 'react';
import { Animated, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { RepVerdict as RepVerdictType } from '../types';

type Props = {
  verdict: RepVerdictType | null;
  onDismiss: () => void;
};

const AUTO_DISMISS_MS = 2000;

export default function RepVerdict({ verdict, onDismiss }: Props) {
  const slideAnim = useRef(new Animated.Value(200)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!verdict) return;

    // Slide up
    Animated.parallel([
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 60,
        friction: 10,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();

    // Auto-dismiss
    timerRef.current = setTimeout(() => {
      dismiss();
    }, AUTO_DISMISS_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [verdict]);

  function dismiss() {
    if (timerRef.current) clearTimeout(timerRef.current);
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 200,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onDismiss());
  }

  if (!verdict) return null;

  const isGood = verdict.result === 'GOOD';

  if (isGood) {
    return (
      <Animated.View
        style={[
          styles.goodCard,
          { transform: [{ translateY: slideAnim }], opacity: opacityAnim },
        ]}
      >
        <TouchableOpacity onPress={dismiss} activeOpacity={0.8}>
          <Text style={styles.goodText}>✓  Rep {verdict.rep} — Good</Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.noRepCard,
        { transform: [{ translateY: slideAnim }], opacity: opacityAnim },
      ]}
    >
      <TouchableOpacity onPress={dismiss} activeOpacity={0.8} style={styles.noRepInner}>
        <View style={styles.noRepHeader}>
          <Text style={styles.noRepTitle}>✗  NO REP — Rep {verdict.rep}</Text>
        </View>

        <View style={styles.noRepBody}>
          <Text style={styles.noRepMeasured}>
            {verdict.angleLabel}: <Text style={styles.noRepValue}>{verdict.measuredAngle}°</Text>
          </Text>
          <Text style={styles.noRepRequired}>
            Required: {verdict.standardLabel}
          </Text>
          <View style={styles.faultRow}>
            <Text style={styles.faultBullet}>▸</Text>
            <Text style={styles.faultLabel}>{verdict.faultLabel}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  goodCard: {
    position: 'absolute',
    bottom: 24,
    alignSelf: 'center',
    backgroundColor: 'rgba(76,175,80,0.9)',
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  goodText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  noRepCard: {
    position: 'absolute',
    bottom: 24,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(20,20,20,0.95)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f44336',
    overflow: 'hidden',
  },
  noRepInner: {
    padding: 16,
    gap: 10,
  },
  noRepHeader: {
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    paddingBottom: 10,
  },
  noRepTitle: {
    color: '#f44336',
    fontSize: 17,
    fontWeight: '700',
  },
  noRepBody: {
    gap: 6,
  },
  noRepMeasured: {
    color: '#ccc',
    fontSize: 15,
  },
  noRepValue: {
    color: '#fff',
    fontWeight: '700',
  },
  noRepRequired: {
    color: '#888',
    fontSize: 13,
  },
  faultRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
  },
  faultBullet: {
    color: '#f44336',
    fontSize: 14,
  },
  faultLabel: {
    color: '#f44336',
    fontSize: 14,
    fontWeight: '600',
  },
});
