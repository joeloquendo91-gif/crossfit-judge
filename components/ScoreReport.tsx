import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { ScoreReport as ScoreReportType } from '../types';

type Props = {
  report: ScoreReportType;
};

const FAULT_TIPS: Record<string, string> = {
  DEPTH: 'Focus on hitting below parallel before driving out of the hole.',
  LOCKOUT: 'Make sure hips and knees are fully extended at the top of each rep.',
  CHIN_HEIGHT: 'Drive your chin above the bar — not just your eyes.',
  FULL_HANG: 'Return to a dead hang between reps — elbows fully locked out.',
};

const FAULT_LABELS: Record<string, string> = {
  DEPTH: 'Insufficient depth',
  LOCKOUT: 'No lockout at top',
  CHIN_HEIGHT: 'Chin did not clear bar',
  FULL_HANG: 'No full hang at bottom',
};

const MAX_BAR_WIDTH = 200;

export default function ScoreReportComponent({ report }: Props) {
  const { totalReps, goodReps, noReps, score, faultBreakdown, movement, timerFormat } = report;
  const maxFault = Math.max(...Object.values(faultBreakdown), 1);

  const activeFaults = Object.entries(faultBreakdown).filter(([, count]) => count > 0);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Score header */}
      <View style={styles.header}>
        <Text style={styles.scoreLabel}>YOUR SCORE</Text>
        <Text style={styles.scoreValue}>
          {goodReps} <Text style={styles.scoreDivider}>/ {totalReps} reps</Text>
        </Text>
        <Text style={styles.scorePct}>{score.toFixed(1)}% accuracy</Text>
        <View style={styles.meta}>
          <Text style={styles.metaText}>{movement.toUpperCase()} · {timerFormat}</Text>
        </View>
      </View>

      {/* No-rep breakdown */}
      {noReps > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>NO-REP BREAKDOWN</Text>

          {Object.entries(faultBreakdown).map(([fault, count]) => {
            const barWidth = (count / maxFault) * MAX_BAR_WIDTH;
            const repNumbers = report.reps
              .filter(r => r.faultType === fault)
              .map(r => r.rep)
              .join(', ');

            return (
              <View key={fault} style={styles.faultRow}>
                <Text style={styles.faultLabel}>{FAULT_LABELS[fault]}</Text>
                <View style={styles.barRow}>
                  <View style={[styles.bar, { width: barWidth, opacity: count > 0 ? 1 : 0.2 }]} />
                  <Text style={styles.faultCount}>{count}</Text>
                </View>
                {repNumbers.length > 0 && (
                  <Text style={styles.repNumbers}>Reps: {repNumbers}</Text>
                )}
              </View>
            );
          })}
        </View>
      )}

      {/* Tips */}
      {activeFaults.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TIPS</Text>
          {activeFaults.map(([fault]) => (
            <View key={fault} style={styles.tipRow}>
              <Text style={styles.tipFault}>{FAULT_LABELS[fault]}</Text>
              <Text style={styles.tipText}>{FAULT_TIPS[fault]}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Perfect score */}
      {noReps === 0 && totalReps > 0 && (
        <View style={styles.perfectBadge}>
          <Text style={styles.perfectText}>🏆 Clean set — zero no-reps</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    gap: 24,
  },
  header: {
    alignItems: 'center',
    gap: 4,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#222',
  },
  scoreLabel: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  scoreValue: {
    color: '#fff',
    fontSize: 56,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  scoreDivider: {
    color: '#555',
    fontSize: 28,
    fontWeight: '400',
  },
  scorePct: {
    color: '#E8FF00',
    fontSize: 18,
    fontWeight: '600',
  },
  meta: {
    marginTop: 8,
  },
  metaText: {
    color: '#555',
    fontSize: 13,
    letterSpacing: 1,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    color: '#888',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  faultRow: {
    gap: 4,
  },
  faultLabel: {
    color: '#ccc',
    fontSize: 14,
    fontWeight: '500',
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  bar: {
    height: 8,
    backgroundColor: '#f44336',
    borderRadius: 4,
  },
  faultCount: {
    color: '#f44336',
    fontSize: 14,
    fontWeight: '700',
  },
  repNumbers: {
    color: '#555',
    fontSize: 12,
  },
  tipRow: {
    backgroundColor: '#1a1a1a',
    borderRadius: 10,
    padding: 14,
    gap: 4,
    borderLeftWidth: 3,
    borderLeftColor: '#E8FF00',
  },
  tipFault: {
    color: '#E8FF00',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  tipText: {
    color: '#aaa',
    fontSize: 14,
    lineHeight: 20,
  },
  perfectBadge: {
    backgroundColor: '#4CAF5022',
    borderColor: '#4CAF50',
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  perfectText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '700',
  },
});
