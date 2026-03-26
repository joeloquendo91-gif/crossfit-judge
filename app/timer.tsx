import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { TimerConfig } from '../types';
import { useTimer } from '../hooks/useTimer';
import TimerConfigComponent from '../components/TimerConfig';
import WorkoutTimer from '../components/WorkoutTimer';

type Screen = 'config' | 'running';

export default function TimerScreen() {
  const router = useRouter();
  const [screen, setScreen] = useState<Screen>('config');
  const [config, setConfig] = useState<TimerConfig>({ format: 'AMRAP', totalDuration: 1200 });

  const timer = useTimer(config);

  function handleStart(cfg: TimerConfig) {
    setConfig(cfg);
    setScreen('running');
  }

  function handleReset() {
    timer.reset();
    setScreen('config');
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>‹ Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Timer</Text>
        <View style={{ width: 60 }} />
      </View>

      {screen === 'config' ? (
        <TimerConfigComponent onStart={handleStart} />
      ) : (
        <View style={styles.timerContainer}>
          <WorkoutTimer
            elapsed={timer.elapsed}
            phaseElapsed={timer.phaseElapsed}
            remaining={timer.remaining}
            currentRound={timer.currentRound}
            phase={timer.phase}
            status={timer.status}
            countdown={timer.countdown}
            format={config.format}
            totalDuration={config.totalDuration}
            intervalDuration={config.intervalDuration}
            workDuration={config.workDuration}
            restDuration={config.restDuration}
            rounds={config.rounds}
            onStart={timer.start}
            onPause={timer.pause}
            onReset={handleReset}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#111',
  },
  backBtn: {
    width: 60,
  },
  backText: {
    color: '#E8FF00',
    fontSize: 16,
  },
  title: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  timerContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
});
