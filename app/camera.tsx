import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Dimensions, Alert,
} from 'react-native';
import WebView from 'react-native-webview';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTimer } from '../hooks/useTimer';
import { useJudge } from '../hooks/useJudge';
import { usePoseDetection } from '../hooks/usePoseDetection';
import WorkoutTimer from '../components/WorkoutTimer';
import TrackingIndicator from '../components/TrackingIndicator';
import RepCounter from '../components/RepCounter';
import RepVerdictCard from '../components/RepVerdict';
import TimerConfigComponent from '../components/TimerConfig';
import { MOVENET_HTML } from '../assets/movenetHtml';
import { Movement, TimerConfig, Keypoint, ScoreReport, RepVerdict, TrackingQuality } from '../types';

const { width: W, height: H } = Dimensions.get('window');

type Screen = 'timerConfig' | 'setup' | 'judging' | 'finished';

export default function CameraScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ movement: string }>();
  const movement = (params.movement ?? 'squat') as Movement;

  const [screen, setScreen] = useState<Screen>('timerConfig');
  const [timerConfig, setTimerConfig] = useState<TimerConfig>({ format: 'AMRAP', totalDuration: 1200 });
  const [keypoints, setKeypoints] = useState<Keypoint[]>([]);
  const [trackingQuality, setTrackingQuality] = useState<TrackingQuality>('LOST');
  const [currentVerdict, setCurrentVerdict] = useState<RepVerdict | null>(null);
  const [workoutStartTime, setWorkoutStartTime] = useState(0);

  const webViewRef = useRef<WebView>(null);
  const judgingRef = useRef(false);

  const timer = useTimer(timerConfig);
  const judge = useJudge(movement);
  const pose = usePoseDetection();

  useEffect(() => {
    if (judge.lastVerdict) setCurrentVerdict(judge.lastVerdict);
  }, [judge.lastVerdict]);

  useEffect(() => {
    if (timer.status === 'FINISHED') {
      judgingRef.current = false;
      setScreen('finished');
    }
  }, [timer.status]);

  const handleWebViewMessage = useCallback((event: any) => {
    const result = pose.handleWebViewMessage(event.nativeEvent.data);
    if (!result || !judgingRef.current) return;

    const { keypoints: kps, quality } = result;

    // Scale normalized (0-1) keypoints to screen pixels
    const scaled: Keypoint[] = kps.map(kp => ({
      ...kp,
      x: kp.x * W,
      y: kp.y * H,
    }));

    setKeypoints(scaled);
    setTrackingQuality(quality);

    if (quality !== 'LOST') {
      const elapsedSeconds = (Date.now() - workoutStartTime) / 1000;
      judge.processFrame(scaled, elapsedSeconds);
    }
  }, [pose.handleWebViewMessage, judge.processFrame, workoutStartTime]);

  function handleTimerConfigDone(cfg: TimerConfig) {
    setTimerConfig(cfg);
    setScreen('setup');
  }

  function handleStartJudging() {
    setWorkoutStartTime(Date.now());
    judgingRef.current = true;
    setScreen('judging');
    timer.start();
  }

  function handleFinish() {
    judgingRef.current = false;
    timer.pause();
    setScreen('finished');
  }

  function handleViewReport() {
    const total = judge.repCount + judge.noRepCount;
    const report: ScoreReport = {
      sessionId: String(Date.now()),
      movement,
      timerFormat: timerConfig.format,
      date: new Date().toISOString(),
      duration: timer.elapsed,
      totalReps: total,
      goodReps: judge.repCount,
      noReps: judge.noRepCount,
      score: total > 0 ? (judge.repCount / total) * 100 : 100,
      faultBreakdown: {
        DEPTH: judge.repLog.filter(r => r.faultType === 'DEPTH').length,
        LOCKOUT: judge.repLog.filter(r => r.faultType === 'LOCKOUT').length,
        CHIN_HEIGHT: judge.repLog.filter(r => r.faultType === 'CHIN_HEIGHT').length,
        FULL_HANG: judge.repLog.filter(r => r.faultType === 'FULL_HANG').length,
      },
      reps: judge.repLog,
    };
    router.push({ pathname: '/report', params: { report: JSON.stringify(report) } });
  }

  // ── Timer config screen ──────────────────────────────────────────
  if (screen === 'timerConfig') {
    return (
      <View style={styles.page}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Timer Setup</Text>
          <View style={{ width: 60 }} />
        </View>
        <TimerConfigComponent onStart={handleTimerConfigDone} />
      </View>
    );
  }

  // ── Setup / ready screen ─────────────────────────────────────────
  if (screen === 'setup') {
    return (
      <View style={styles.page}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setScreen('timerConfig')}>
            <Text style={styles.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Ready</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={styles.setupBody}>
          <Text style={styles.setupMovement}>{movement.toUpperCase()}</Text>
          <Text style={styles.setupHint}>
            {movement === 'squat'
              ? 'Place phone side-on at floor level. Full body must be in frame.'
              : 'Place phone side-on. Bar and full body must be visible.'}
          </Text>
          {!pose.isReady && (
            <Text style={styles.loadingText}>
              {pose.error ? `Error: ${pose.error}` : 'MoveNet loading in background...'}
            </Text>
          )}
          <TouchableOpacity style={styles.startBtn} onPress={handleStartJudging}>
            <Text style={styles.startBtnText}>Start Judging</Text>
          </TouchableOpacity>
          <Text style={styles.startHint}>
            MoveNet will finish loading once the camera opens.
          </Text>
        </View>
      </View>
    );
  }

  // ── Finished screen ──────────────────────────────────────────────
  if (screen === 'finished') {
    return (
      <View style={[styles.page, styles.finishedPage]}>
        <Text style={styles.finishedTime}>TIME!</Text>
        <Text style={styles.finishedScore}>
          {judge.repCount} / {judge.repCount + judge.noRepCount} reps
        </Text>
        <TouchableOpacity style={styles.startBtn} onPress={handleViewReport}>
          <Text style={styles.startBtnText}>View Report</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 8 }}>
          <Text style={styles.secondaryLink}>Back to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ── Judging screen ───────────────────────────────────────────────
  return (
    <View style={styles.cameraRoot}>
      {/* WebView — full screen, handles camera + TF.js + skeleton drawing */}
      <WebView
        ref={webViewRef}
        source={{ html: MOVENET_HTML }}
        style={StyleSheet.absoluteFill}
        javaScriptEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        onMessage={handleWebViewMessage}
        originWhitelist={['*']}
        allowsFullscreenVideo={false}
        scrollEnabled={false}
      />

      {/* Timer — pinned top */}
      <View style={styles.timerBar}>
        <WorkoutTimer
          elapsed={timer.elapsed}
          phaseElapsed={timer.phaseElapsed}
          remaining={timer.remaining}
          currentRound={timer.currentRound}
          phase={timer.phase}
          status={timer.status}
          countdown={timer.countdown}
          format={timerConfig.format}
          totalDuration={timerConfig.totalDuration}
          intervalDuration={timerConfig.intervalDuration}
          workDuration={timerConfig.workDuration}
          restDuration={timerConfig.restDuration}
          rounds={timerConfig.rounds}
          onStart={timer.start}
          onPause={timer.pause}
          onReset={timer.reset}
          compact
        />
        <TrackingIndicator quality={trackingQuality} />
      </View>

      {/* Rep counter — right side */}
      <View style={styles.repCounterWrap}>
        <RepCounter
          repCount={judge.repCount}
          noRepCount={judge.noRepCount}
          lastVerdict={judge.lastVerdict}
        />
      </View>

      {/* Tracking lost warning */}
      {trackingQuality === 'LOST' && screen === 'judging' && (
        <View style={styles.lostWarning}>
          <Text style={styles.lostWarningText}>
            Judging paused — adjust camera angle or improve lighting
          </Text>
        </View>
      )}

      {/* No-rep card */}
      <RepVerdictCard verdict={currentVerdict} onDismiss={() => setCurrentVerdict(null)} />

      {/* Finish button */}
      <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
        <Text style={styles.finishBtnText}>Finish</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: '#111',
  },
  backText: { color: '#E8FF00', fontSize: 16, width: 60 },
  headerTitle: { color: '#fff', fontSize: 17, fontWeight: '600' },
  setupBody: { flex: 1, padding: 32, gap: 20, justifyContent: 'center' },
  setupMovement: {
    color: '#E8FF00', fontSize: 28, fontWeight: '900',
    letterSpacing: 4, textAlign: 'center',
  },
  setupHint: { color: '#777', fontSize: 15, textAlign: 'center', lineHeight: 22 },
  loadingText: { color: '#555', fontSize: 13, textAlign: 'center' },
  startBtn: {
    backgroundColor: '#E8FF00', borderRadius: 12,
    paddingVertical: 18, alignItems: 'center', marginTop: 8,
  },
  startBtnText: { color: '#000', fontSize: 18, fontWeight: '700' },
  startHint: { color: '#444', fontSize: 13, textAlign: 'center' },
  secondaryLink: { color: '#555', fontSize: 15, textAlign: 'center', padding: 12 },
  finishedPage: { justifyContent: 'center', alignItems: 'center', gap: 20, padding: 32 },
  finishedTime: {
    color: '#E8FF00', fontSize: 48, fontWeight: '900', letterSpacing: 6,
  },
  finishedScore: { color: '#fff', fontSize: 32, fontWeight: '700' },
  // Camera / judging
  cameraRoot: { flex: 1, backgroundColor: '#000' },
  timerBar: {
    position: 'absolute', top: 52, left: 16, right: 16,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    zIndex: 10,
  },
  repCounterWrap: {
    position: 'absolute', right: 16, top: '38%', zIndex: 10,
  },
  lostWarning: {
    position: 'absolute', top: 110, left: 16, right: 16,
    backgroundColor: 'rgba(244,67,54,0.85)', borderRadius: 10,
    padding: 12, zIndex: 10,
  },
  lostWarningText: { color: '#fff', fontSize: 13, textAlign: 'center', fontWeight: '500' },
  finishBtn: {
    position: 'absolute', bottom: 40, right: 20, zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 10,
    paddingHorizontal: 20, paddingVertical: 10,
    borderWidth: 1, borderColor: '#444',
  },
  finishBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },
});
