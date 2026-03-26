import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RepVerdict } from '../types';

type Props = {
  repCount: number;
  noRepCount: number;
  lastVerdict: RepVerdict | null;
};

export default function RepCounter({ repCount, noRepCount, lastVerdict }: Props) {
  const isNoRep = lastVerdict?.result === 'NO_REP';

  return (
    <View style={styles.container}>
      <View style={styles.main}>
        <Text style={styles.repNumber}>{repCount}</Text>
        <Text style={styles.repLabel}>REPS</Text>
      </View>

      {noRepCount > 0 && (
        <View style={styles.noRepBadge}>
          <Text style={styles.noRepText}>{noRepCount} no-rep{noRepCount !== 1 ? 's' : ''}</Text>
        </View>
      )}

      {lastVerdict && (
        <View style={[styles.verdictBadge, isNoRep ? styles.noRepVerdictBadge : styles.goodVerdictBadge]}>
          <Text style={styles.verdictBadgeText}>
            {isNoRep ? '✗' : '✓'} Rep {lastVerdict.rep}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 6,
  },
  main: {
    alignItems: 'center',
  },
  repNumber: {
    color: '#fff',
    fontSize: 64,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    lineHeight: 72,
  },
  repLabel: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 3,
  },
  noRepBadge: {
    backgroundColor: '#f4433622',
    borderColor: '#f44336',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  noRepText: {
    color: '#f44336',
    fontSize: 13,
    fontWeight: '600',
  },
  verdictBadge: {
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 2,
  },
  goodVerdictBadge: {
    backgroundColor: '#4CAF5022',
    borderColor: '#4CAF50',
    borderWidth: 1,
  },
  noRepVerdictBadge: {
    backgroundColor: '#f4433622',
    borderColor: '#f44336',
    borderWidth: 1,
  },
  verdictBadgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
});
