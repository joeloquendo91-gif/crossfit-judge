export type RepVerdict = {
  rep: number;
  timestamp: number;          // seconds into workout
  result: 'GOOD' | 'NO_REP';
  movement: 'squat' | 'pullup';

  measuredAngle: number;      // e.g. 97.3 degrees
  angleLabel: string;         // e.g. "Knee angle at bottom"

  requiredAngle: number;      // e.g. 90
  standardLabel: string;      // e.g. "Must be below 90° for depth"
  standardMet: boolean;

  faultType: 'DEPTH' | 'LOCKOUT' | 'CHIN_HEIGHT' | 'FULL_HANG' | null;
  faultLabel: string;

  trackingQuality: 'GOOD' | 'PARTIAL' | 'LOST';
};

export type AuditTrail = {
  sessionId: string;
  movement: string;
  timerFormat: string;
  timerDuration: number;
  startedAt: string;          // ISO timestamp
  completedAt: string;
  deviceModel: string;
  appVersion: string;
  reps: RepVerdict[];
};

export type TrackingQuality = 'GOOD' | 'PARTIAL' | 'LOST';

export type TimerFormat = 'AMRAP' | 'FOR_TIME' | 'EMOM' | 'TABATA';

export type TimerConfig = {
  format: TimerFormat;
  totalDuration?: number;    // AMRAP / FOR_TIME cap in seconds
  workDuration?: number;     // TABATA work interval (default 20s)
  restDuration?: number;     // TABATA rest interval (default 10s)
  rounds?: number;           // EMOM or TABATA rounds
  intervalDuration?: number; // EMOM interval length in seconds (default 60, 30s increments)
  countdownDuration?: number; // countdown before start in seconds (default 3)
};

export type TimerStatus = 'IDLE' | 'COUNTDOWN' | 'RUNNING' | 'PAUSED' | 'FINISHED';

export type Movement = 'squat' | 'pullup';

export type Keypoint = {
  name: string;
  x: number;
  y: number;
  score: number;
};

export type FrameAnalyzer = (
  keypoints: Keypoint[],
  timestamp: number,
  trackingQuality: TrackingQuality
) => FrameAnalyzeResult;

export type FrameAnalyzeResult = {
  repComplete?: boolean;
  verdict?: RepVerdict;
};

export type ScoreReport = {
  sessionId: string;
  movement: Movement;
  timerFormat: TimerFormat;
  date: string;
  duration: number;
  totalReps: number;
  goodReps: number;
  noReps: number;
  score: number;
  faultBreakdown: {
    DEPTH: number;
    LOCKOUT: number;
    CHIN_HEIGHT: number;
    FULL_HANG: number;
  };
  reps: RepVerdict[];
};
