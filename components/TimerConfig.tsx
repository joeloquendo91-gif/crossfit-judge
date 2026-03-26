import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput,
  StyleSheet, ScrollView,
} from 'react-native';
import { TimerConfig, TimerFormat } from '../types';
import { EMOM_INTERVALS, COUNTDOWN_OPTIONS } from '../hooks/useTimer';

type Props = { onStart: (config: TimerConfig) => void };

const FORMATS: TimerFormat[] = ['AMRAP', 'FOR_TIME', 'EMOM', 'TABATA'];
const FORMAT_LABELS: Record<TimerFormat, string> = {
  AMRAP: 'AMRAP', FOR_TIME: 'For Time', EMOM: 'EMOM', TABATA: 'Tabata',
};
const FORMAT_DESCRIPTIONS: Record<TimerFormat, string> = {
  AMRAP: 'As many rounds/reps as possible — counts up',
  FOR_TIME: 'Race the clock — counts up to your time cap',
  EMOM: 'Every interval on the minute — configurable length',
  TABATA: 'Alternating work / rest intervals',
};

export default function TimerConfigComponent({ onStart }: Props) {
  const [format, setFormat] = useState<TimerFormat>('AMRAP');
  const [totalMinutes, setTotalMinutes] = useState('20');
  const [totalSeconds, setTotalSeconds] = useState('0');
  const [workSeconds, setWorkSeconds] = useState('20');
  const [restSeconds, setRestSeconds] = useState('10');
  const [rounds, setRounds] = useState('8');
  const [intervalDuration, setIntervalDuration] = useState(60); // EMOM interval
  const [countdownDuration, setCountdownDuration] = useState(3);

  function handleStart() {
    const totalDuration = parseInt(totalMinutes || '0') * 60 + parseInt(totalSeconds || '0');
    onStart({
      format,
      totalDuration: ['AMRAP', 'FOR_TIME'].includes(format) ? totalDuration : undefined,
      workDuration: format === 'TABATA' ? parseInt(workSeconds || '20') : undefined,
      restDuration: format === 'TABATA' ? parseInt(restSeconds || '10') : undefined,
      rounds: ['EMOM', 'TABATA'].includes(format) ? parseInt(rounds || '8') : undefined,
      intervalDuration: format === 'EMOM' ? intervalDuration : undefined,
      countdownDuration,
    });
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Format selector */}
      <Text style={styles.label}>Format</Text>
      <View style={styles.formatRow}>
        {FORMATS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.formatBtn, format === f && styles.formatBtnActive]}
            onPress={() => setFormat(f)}
          >
            <Text style={[styles.formatBtnText, format === f && styles.formatBtnTextActive]}>
              {FORMAT_LABELS[f]}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.description}>{FORMAT_DESCRIPTIONS[format]}</Text>

      {/* Duration — AMRAP / FOR_TIME */}
      {(format === 'AMRAP' || format === 'FOR_TIME') && (
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            {format === 'FOR_TIME' ? 'Time Cap' : 'Duration'}
          </Text>
          <View style={styles.row}>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input} keyboardType="number-pad"
                value={totalMinutes} onChangeText={setTotalMinutes} maxLength={3}
              />
              <Text style={styles.inputUnit}>min</Text>
            </View>
            <Text style={styles.colon}>:</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input} keyboardType="number-pad"
                value={totalSeconds} onChangeText={setTotalSeconds} maxLength={2}
              />
              <Text style={styles.inputUnit}>sec</Text>
            </View>
          </View>
        </View>
      )}

      {/* EMOM */}
      {format === 'EMOM' && (
        <>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Interval Length</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.pillScroll}>
              <View style={styles.pillRow}>
                {EMOM_INTERVALS.map(opt => (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.pill, intervalDuration === opt.value && styles.pillActive]}
                    onPress={() => setIntervalDuration(opt.value)}
                  >
                    <Text style={[styles.pillText, intervalDuration === opt.value && styles.pillTextActive]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Rounds</Text>
            <View style={styles.row}>
              <View style={styles.inputWrap}>
                <TextInput
                  style={styles.input} keyboardType="number-pad"
                  value={rounds} onChangeText={setRounds} maxLength={3}
                />
                <Text style={styles.inputUnit}>rounds</Text>
              </View>
              <Text style={styles.totalTime}>
                = {formatTotal(
                  (EMOM_INTERVALS.find(i => i.value === intervalDuration)?.value ?? 60) *
                  parseInt(rounds || '0')
                )}
              </Text>
            </View>
          </View>
        </>
      )}

      {/* Tabata */}
      {format === 'TABATA' && (
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Work / Rest / Rounds</Text>
          <View style={styles.row}>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input} keyboardType="number-pad"
                value={workSeconds} onChangeText={setWorkSeconds} maxLength={3}
              />
              <Text style={styles.inputUnit}>work</Text>
            </View>
            <Text style={styles.colon}>/</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input} keyboardType="number-pad"
                value={restSeconds} onChangeText={setRestSeconds} maxLength={3}
              />
              <Text style={styles.inputUnit}>rest</Text>
            </View>
            <Text style={styles.colon}>/</Text>
            <View style={styles.inputWrap}>
              <TextInput
                style={styles.input} keyboardType="number-pad"
                value={rounds} onChangeText={setRounds} maxLength={3}
              />
              <Text style={styles.inputUnit}>rds</Text>
            </View>
          </View>
        </View>
      )}

      {/* Countdown before start */}
      <View style={styles.inputGroup}>
        <Text style={styles.label}>Countdown Before Start</Text>
        <View style={styles.pillRow}>
          {COUNTDOWN_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt}
              style={[styles.pill, countdownDuration === opt && styles.pillActive]}
              onPress={() => setCountdownDuration(opt)}
            >
              <Text style={[styles.pillText, countdownDuration === opt && styles.pillTextActive]}>
                {opt === 0 ? 'Off' : opt === 3 ? '3·2·1·Go' : `${opt}s`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.startBtn} onPress={handleStart}>
        <Text style={styles.startBtnText}>Set Timer</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function formatTotal(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s > 0 ? `${m}m ${s}s total` : `${m} min total`;
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 20 },
  label: {
    color: '#fff', fontSize: 13, fontWeight: '600',
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8,
  },
  description: { color: '#666', fontSize: 13, marginTop: -12 },
  formatRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  formatBtn: {
    paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8,
    borderWidth: 1, borderColor: '#333', backgroundColor: '#1a1a1a',
  },
  formatBtnActive: { backgroundColor: '#E8FF00', borderColor: '#E8FF00' },
  formatBtnText: { color: '#aaa', fontSize: 14, fontWeight: '600' },
  formatBtnTextActive: { color: '#000' },
  inputGroup: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  inputWrap: { alignItems: 'center', gap: 4 },
  input: {
    backgroundColor: '#1a1a1a', color: '#fff', fontSize: 28, fontWeight: '700',
    width: 72, height: 60, borderRadius: 8, borderWidth: 1, borderColor: '#333', textAlign: 'center',
  },
  inputUnit: { color: '#555', fontSize: 11, textTransform: 'uppercase' },
  colon: { color: '#444', fontSize: 24, fontWeight: '700', marginBottom: 16 },
  totalTime: { color: '#666', fontSize: 13, marginLeft: 8, marginBottom: 16 },
  pillScroll: { marginHorizontal: -4 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999,
    borderWidth: 1, borderColor: '#333', backgroundColor: '#1a1a1a',
  },
  pillActive: { backgroundColor: '#E8FF0022', borderColor: '#E8FF00' },
  pillText: { color: '#666', fontSize: 14, fontWeight: '600' },
  pillTextActive: { color: '#E8FF00' },
  startBtn: {
    backgroundColor: '#E8FF00', borderRadius: 12,
    paddingVertical: 18, alignItems: 'center', marginTop: 8,
  },
  startBtnText: { color: '#000', fontSize: 18, fontWeight: '700' },
});
