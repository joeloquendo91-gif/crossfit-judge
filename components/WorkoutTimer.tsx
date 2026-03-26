import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TimerFormat, TimerStatus } from '../types';
import { formatTime } from '../hooks/useTimer';

type Props = {
  elapsed: number;
  phaseElapsed: number;
  remaining: number;
  currentRound: number;
  phase: 'WORK' | 'REST' | null;
  status: TimerStatus;
  countdown: number;
  format: TimerFormat;
  totalDuration?: number;
  intervalDuration?: number;
  workDuration?: number;
  restDuration?: number;
  rounds?: number;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  compact?: boolean;
};

export default function WorkoutTimer({
  elapsed, phaseElapsed, remaining, currentRound,
  phase, status, countdown, format,
  totalDuration = 0, intervalDuration = 60,
  workDuration = 20, restDuration = 10, rounds = 8,
  onStart, onPause, onReset,
  compact = false,
}: Props) {
  const isRunning = status === 'RUNNING';
  const isCountdown = status === 'COUNTDOWN';
  const isFinished = status === 'FINISHED';
  const isIdle = status === 'IDLE';
  const isPaused = status === 'PAUSED';

  // ── COMPACT (embedded in camera screen) ─────────────────────────
  if (compact) {
    if (isCountdown) {
      return (
        <View style={styles.compactCountdown}>
          <Text style={styles.compactCountdownNum}>{countdown > 0 ? countdown : 'GO'}</Text>
        </View>
      );
    }
    return (
      <View style={[styles.compact, phase === 'REST' && styles.compactRest]}>
        <Text style={styles.compactTime}>{formatTime(elapsed)}</Text>
        {format === 'EMOM' && (
          <Text style={styles.compactSub}>Rd {currentRound}/{rounds}</Text>
        )}
        {format === 'TABATA' && (
          <Text style={styles.compactSub}>{phase} · {currentRound}/{rounds}</Text>
        )}
        {isFinished && <Text style={styles.compactFinished}>DONE</Text>}
      </View>
    );
  }

  // ── FULL ────────────────────────────────────────────────────────

  // Countdown screen
  if (isCountdown) {
    return (
      <View style={styles.countdownContainer}>
        <Text style={styles.countdownNum}>{countdown > 0 ? countdown : 'GO!'}</Text>
        <Text style={styles.countdownSub}>Get ready...</Text>
      </View>
    );
  }

  // Main display time — always elapsed (counts up)
  let mainDisplay = formatTime(elapsed);
  let subLabel = '';
  let subValue = '';

  switch (format) {
    case 'AMRAP':
      subLabel = 'Cap';
      subValue = formatTime(totalDuration);
      break;
    case 'FOR_TIME':
      subLabel = 'Cap';
      subValue = formatTime(totalDuration);
      break;
    case 'EMOM':
      mainDisplay = formatTime(phaseElapsed); // time within current interval
      subLabel = `Round ${currentRound} / ${rounds}`;
      subValue = formatTime(elapsed); // total elapsed as secondary
      break;
    case 'TABATA':
      mainDisplay = formatTime(phaseElapsed); // time within current phase
      subLabel = `Round ${currentRound} / ${rounds}`;
      break;
  }

  // Progress bar (elapsed / total)
  const totalTime = (() => {
    switch (format) {
      case 'AMRAP': case 'FOR_TIME': return totalDuration;
      case 'EMOM': return intervalDuration * rounds;
      case 'TABATA': return (workDuration + restDuration) * rounds;
    }
  })();
  const progress = totalTime > 0 ? Math.min(elapsed / totalTime, 1) : 0;

  return (
    <View style={styles.container}>
      {/* Phase badge — Tabata */}
      {format === 'TABATA' && phase && (
        <View style={[styles.phaseBadge, phase === 'REST' && styles.phaseBadgeRest]}>
          <Text style={styles.phaseBadgeText}>{phase}</Text>
        </View>
      )}

      {/* Main time */}
      <View style={styles.timeWrap}>
        <Text style={[styles.time, isFinished && styles.timeFinished]}>{mainDisplay}</Text>

        {format === 'EMOM' && (
          <>
            <Text style={styles.roundLabel}>{subLabel}</Text>
            <Text style={styles.totalElapsed}>Total: {subValue}</Text>
          </>
        )}
        {format === 'TABATA' && (
          <Text style={styles.roundLabel}>{subLabel}</Text>
        )}
        {(format === 'AMRAP' || format === 'FOR_TIME') && !isIdle && (
          <Text style={styles.capLabel}>{subLabel}: {subValue}</Text>
        )}

        {isFinished && <Text style={styles.finishedLabel}>TIME!</Text>}
      </View>

      {/* Progress bar */}
      {!isIdle && (
        <View style={styles.progressTrack}>
          <View style={[styles.progressBar, { width: `${progress * 100}%` }]} />
        </View>
      )}

      {/* Controls */}
      <View style={styles.controls}>
        {!isFinished && (
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={isRunning ? onPause : onStart}
          >
            <Text style={styles.primaryBtnText}>
              {isRunning ? 'Pause' : isIdle ? 'Start' : 'Resume'}
            </Text>
          </TouchableOpacity>
        )}
        {!isIdle && (
          <TouchableOpacity style={styles.resetBtn} onPress={onReset}>
            <Text style={styles.resetBtnText}>Reset</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 24, paddingHorizontal: 24 },
  timeWrap: { alignItems: 'center', gap: 6 },
  phaseBadge: {
    backgroundColor: '#4CAF50', borderRadius: 8,
    paddingHorizontal: 20, paddingVertical: 8,
  },
  phaseBadgeRest: { backgroundColor: '#f44336' },
  phaseBadgeText: { color: '#fff', fontSize: 18, fontWeight: '700', letterSpacing: 2 },
  time: {
    color: '#fff', fontSize: 80, fontWeight: '700',
    fontVariant: ['tabular-nums'], letterSpacing: -2,
  },
  timeFinished: { color: '#E8FF00' },
  roundLabel: { color: '#888', fontSize: 18, fontWeight: '500' },
  totalElapsed: { color: '#555', fontSize: 14 },
  capLabel: { color: '#555', fontSize: 15 },
  finishedLabel: { color: '#E8FF00', fontSize: 32, fontWeight: '900', letterSpacing: 4 },
  progressTrack: {
    width: '100%', height: 4, backgroundColor: '#222',
    borderRadius: 2, overflow: 'hidden',
  },
  progressBar: { height: 4, backgroundColor: '#E8FF00', borderRadius: 2 },
  controls: { flexDirection: 'row', gap: 12, width: '100%' },
  primaryBtn: {
    flex: 1, backgroundColor: '#E8FF00',
    borderRadius: 12, paddingVertical: 18, alignItems: 'center',
  },
  primaryBtnText: { color: '#000', fontSize: 20, fontWeight: '700' },
  resetBtn: {
    backgroundColor: '#1a1a1a', borderRadius: 12,
    paddingVertical: 18, paddingHorizontal: 24, alignItems: 'center',
  },
  resetBtnText: { color: '#666', fontSize: 18, fontWeight: '600' },
  // Countdown
  countdownContainer: { alignItems: 'center', gap: 12 },
  countdownNum: {
    color: '#E8FF00', fontSize: 120, fontWeight: '900',
    fontVariant: ['tabular-nums'],
  },
  countdownSub: { color: '#555', fontSize: 18, letterSpacing: 2 },
  // Compact
  compact: {
    backgroundColor: 'rgba(0,0,0,0.65)', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 6,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  compactRest: { backgroundColor: 'rgba(244,67,54,0.7)' },
  compactTime: { color: '#fff', fontSize: 22, fontWeight: '700', fontVariant: ['tabular-nums'] },
  compactSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13 },
  compactFinished: { color: '#E8FF00', fontSize: 13, fontWeight: '700' },
  compactCountdown: {
    backgroundColor: 'rgba(232,255,0,0.15)', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 4,
    borderWidth: 1, borderColor: '#E8FF00',
  },
  compactCountdownNum: { color: '#E8FF00', fontSize: 22, fontWeight: '900' },
});
