import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TrackingQuality } from '../types';

type Props = {
  quality: TrackingQuality;
};

const LABELS: Record<TrackingQuality, string> = {
  GOOD: 'Tracking: Good',
  PARTIAL: 'Tracking: Partial',
  LOST: 'Tracking: Lost',
};

const COLORS: Record<TrackingQuality, string> = {
  GOOD: '#4CAF50',
  PARTIAL: '#FF9800',
  LOST: '#f44336',
};

const DOT_COLORS: Record<TrackingQuality, string> = {
  GOOD: '#69F0AE',
  PARTIAL: '#FFD740',
  LOST: '#FF5252',
};

export default function TrackingIndicator({ quality }: Props) {
  return (
    <View style={[styles.pill, { backgroundColor: COLORS[quality] + '33', borderColor: COLORS[quality] }]}>
      <View style={[styles.dot, { backgroundColor: DOT_COLORS[quality] }]} />
      <Text style={[styles.label, { color: COLORS[quality] }]}>{LABELS[quality]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
});
