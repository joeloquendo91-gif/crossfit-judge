import { useState, useRef, useCallback, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { TimerConfig, TimerStatus } from '../types';

type TimerState = {
  elapsed: number;           // total elapsed seconds (counts up)
  phaseElapsed: number;      // elapsed within current interval/phase (EMOM, TABATA)
  remaining: number;         // time left in total workout (for cap enforcement)
  currentRound: number;
  phase: 'WORK' | 'REST' | null;
  status: TimerStatus;
  countdown: number;         // current countdown value (3,2,1,0)
};

export function useTimer(config: TimerConfig) {
  const {
    format,
    totalDuration = 0,
    workDuration = 20,
    restDuration = 10,
    rounds = 8,
    intervalDuration = 60,
    countdownDuration = 3,
  } = config;

  const getTotalTime = () => {
    switch (format) {
      case 'AMRAP':
      case 'FOR_TIME': return totalDuration;
      case 'EMOM': return intervalDuration * rounds;
      case 'TABATA': return (workDuration + restDuration) * rounds;
    }
  };

  const getInitialState = (): TimerState => ({
    elapsed: 0,
    phaseElapsed: 0,
    remaining: getTotalTime(),
    currentRound: 1,
    phase: format === 'TABATA' ? 'WORK' : null,
    status: 'IDLE',
    countdown: countdownDuration,
  });

  const [state, setState] = useState<TimerState>(getInitialState);

  const startTimeRef = useRef<number | null>(null);
  const pausedElapsedRef = useRef<number>(0);
  const countdownStartRef = useRef<number | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastHapticRef = useRef<number>(-1);
  const configRef = useRef(config);
  useEffect(() => { configRef.current = config; }, [config]);

  const tick = useCallback(() => {
    const cfg = configRef.current;
    const {
      format, totalDuration = 0, workDuration = 20,
      restDuration = 10, rounds = 8, intervalDuration = 60,
      countdownDuration = 3,
    } = cfg;

    const now = Date.now();

    setState(prev => {
      // ── COUNTDOWN PHASE ────────────────────────────────────────
      if (prev.status === 'COUNTDOWN' && countdownStartRef.current !== null) {
        const cdElapsed = (now - countdownStartRef.current) / 1000;
        const cdRemaining = countdownDuration - cdElapsed;
        const cdValue = Math.ceil(cdRemaining);

        // Haptic on each whole second
        if (cdValue !== lastHapticRef.current && cdValue > 0) {
          lastHapticRef.current = cdValue;
          Haptics.impactAsync(
            cdValue <= 3
              ? Haptics.ImpactFeedbackStyle.Heavy
              : Haptics.ImpactFeedbackStyle.Light
          );
        }

        if (cdRemaining <= 0) {
          // GO — transition to running
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          startTimeRef.current = now;
          pausedElapsedRef.current = 0;
          lastHapticRef.current = -1;
          return { ...prev, status: 'RUNNING', countdown: 0, elapsed: 0, phaseElapsed: 0 };
        }

        return { ...prev, countdown: Math.max(0, cdValue) };
      }

      // ── RUNNING PHASE ──────────────────────────────────────────
      if (prev.status !== 'RUNNING' || startTimeRef.current === null) return prev;

      const elapsed = pausedElapsedRef.current + (now - startTimeRef.current) / 1000;
      const totalTime = (() => {
        switch (format) {
          case 'AMRAP': case 'FOR_TIME': return totalDuration;
          case 'EMOM': return intervalDuration * rounds;
          case 'TABATA': return (workDuration + restDuration) * rounds;
        }
      })();

      const remaining = Math.max(0, totalTime - elapsed);
      const next: TimerState = { ...prev, elapsed, remaining };

      switch (format) {
        case 'AMRAP':
        case 'FOR_TIME': {
          // Alert last 3 seconds
          const secsLeft = Math.floor(remaining);
          if (secsLeft <= 3 && secsLeft >= 1 && secsLeft !== lastHapticRef.current) {
            lastHapticRef.current = secsLeft;
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          next.phaseElapsed = elapsed;
          if (remaining <= 0) return finish(next);
          break;
        }

        case 'EMOM': {
          const phaseElapsed = elapsed % intervalDuration;
          next.phaseElapsed = phaseElapsed;
          next.currentRound = Math.min(Math.floor(elapsed / intervalDuration) + 1, rounds);

          // Alert last 3 seconds of each interval
          const secsLeftInInterval = intervalDuration - phaseElapsed;
          if (secsLeftInInterval <= 3 && secsLeftInInterval >= 1) {
            const key = next.currentRound * 1000 + Math.floor(secsLeftInInterval);
            if (key !== lastHapticRef.current) {
              lastHapticRef.current = key;
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }
          }
          // Alert on new round start
          if (phaseElapsed < 0.15 && next.currentRound !== prev.currentRound) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }

          if (remaining <= 0) return finish(next);
          break;
        }

        case 'TABATA': {
          const cycleLength = workDuration + restDuration;
          const cycleElapsed = elapsed % cycleLength;
          next.currentRound = Math.min(Math.floor(elapsed / cycleLength) + 1, rounds);
          const newPhase: 'WORK' | 'REST' = cycleElapsed < workDuration ? 'WORK' : 'REST';
          const timeInPhase = newPhase === 'WORK' ? cycleElapsed : cycleElapsed - workDuration;
          next.phaseElapsed = timeInPhase;
          next.phase = newPhase;

          if (prev.phase !== newPhase) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          }

          const phaseDuration = newPhase === 'WORK' ? workDuration : restDuration;
          const secsLeftInPhase = phaseDuration - timeInPhase;
          if (secsLeftInPhase <= 3 && secsLeftInPhase >= 1) {
            const key = next.currentRound * 1000 + (newPhase === 'WORK' ? 1 : 2) * 100 + Math.floor(secsLeftInPhase);
            if (key !== lastHapticRef.current) {
              lastHapticRef.current = key;
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }
          }

          if (remaining <= 0) return finish(next);
          break;
        }
      }

      return next;
    });
  }, []);

  function finish(s: TimerState): TimerState {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    return { ...s, status: 'FINISHED' };
  }

  const start = useCallback(() => {
    const cd = configRef.current.countdownDuration ?? 3;
    if (cd > 0) {
      countdownStartRef.current = Date.now();
      lastHapticRef.current = -1;
      setState(prev => ({ ...prev, status: 'COUNTDOWN', countdown: cd }));
    } else {
      startTimeRef.current = Date.now();
      pausedElapsedRef.current = 0;
      setState(prev => ({ ...prev, status: 'RUNNING', countdown: 0 }));
    }
    intervalRef.current = setInterval(tick, 100);
  }, [tick]);

  const pause = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    pausedElapsedRef.current = state.elapsed;
    startTimeRef.current = null;
    setState(prev => ({ ...prev, status: 'PAUSED' }));
  }, [state.elapsed]);

  const reset = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null; }
    startTimeRef.current = null;
    countdownStartRef.current = null;
    pausedElapsedRef.current = 0;
    lastHapticRef.current = -1;
    setState(getInitialState());
  }, [format, totalDuration, workDuration, restDuration, rounds, intervalDuration, countdownDuration]);

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  return { ...state, start, pause, reset };
}

export function formatTime(seconds: number): string {
  const s = Math.abs(seconds);
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export const EMOM_INTERVALS: { value: number; label: string }[] = [
  { value: 30, label: ':30' },
  { value: 60, label: '1:00' },
  { value: 90, label: '1:30' },
  { value: 120, label: '2:00' },
  { value: 150, label: '2:30' },
  { value: 180, label: '3:00' },
  { value: 210, label: '3:30' },
  { value: 240, label: '4:00' },
  { value: 270, label: '4:30' },
  { value: 300, label: '5:00' },
];

export const COUNTDOWN_OPTIONS = [0, 3, 5, 10, 15, 20];
