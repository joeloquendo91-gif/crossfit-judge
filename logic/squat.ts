import { FrameAnalyzer, FrameAnalyzeResult, Keypoint, RepVerdict, TrackingQuality } from '../types';
import { getAngle } from '../utils/angles';
import { getKP } from '../utils/landmarks';

const THRESHOLD_BOTTOM = 90;   // knee angle must reach below this for depth
const THRESHOLD_TOP = 160;     // knee angle must reach above this for lockout
const DEBOUNCE_MS = 300;

type SquatPhase = 'STANDING' | 'DESCENDING' | 'BOTTOM' | 'ASCENDING';

export function createSquatAnalyzer(): FrameAnalyzer {
  let phase: SquatPhase = 'STANDING';
  let hitDepth = false;
  let bottomAngle = 180;
  let repCount = 0;
  let lastTransitionTime = 0;

  return function analyze(
    keypoints: Keypoint[],
    timestamp: number,
    trackingQuality: TrackingQuality
  ): FrameAnalyzeResult {
    // Determine which side is more visible
    const leftKnee = getKP(keypoints, 'left_knee');
    const rightKnee = getKP(keypoints, 'right_knee');
    const useRight = (rightKnee?.score ?? 0) >= (leftKnee?.score ?? 0);
    const side = useRight ? 'right' : 'left';

    const hip = getKP(keypoints, `${side}_hip`);
    const knee = getKP(keypoints, `${side}_knee`);
    const ankle = getKP(keypoints, `${side}_ankle`);

    if (!hip || !knee || !ankle) return {};
    if (hip.score < 0.3 || knee.score < 0.3 || ankle.score < 0.3) return {};

    const kneeAngle = getAngle(hip, knee, ankle);
    const now = Date.now();

    // Log to console for debugging (Step 6 of build plan)
    console.log(`[squat] phase=${phase} kneeAngle=${kneeAngle.toFixed(1)} side=${side}`);

    if (now - lastTransitionTime < DEBOUNCE_MS) return {};

    switch (phase) {
      case 'STANDING':
        if (kneeAngle < 140) {
          phase = 'DESCENDING';
          hitDepth = false;
          bottomAngle = kneeAngle;
          lastTransitionTime = now;
        }
        break;

      case 'DESCENDING':
        if (kneeAngle < bottomAngle) bottomAngle = kneeAngle;
        if (kneeAngle <= THRESHOLD_BOTTOM) hitDepth = true;
        if (kneeAngle < 80) {
          phase = 'BOTTOM';
          lastTransitionTime = now;
        }
        break;

      case 'BOTTOM':
        if (kneeAngle < bottomAngle) bottomAngle = kneeAngle;
        if (kneeAngle > 100) {
          phase = 'ASCENDING';
          lastTransitionTime = now;
        }
        break;

      case 'ASCENDING':
        if (kneeAngle >= THRESHOLD_TOP) {
          // Rep complete
          repCount++;
          const prevPhase = phase;
          phase = 'STANDING';
          lastTransitionTime = now;

          const isGoodRep = hitDepth;
          const faultType = !isGoodRep ? 'DEPTH' : null;

          const verdict: RepVerdict = {
            rep: repCount,
            timestamp,
            result: isGoodRep ? 'GOOD' : 'NO_REP',
            movement: 'squat',
            measuredAngle: Math.round(bottomAngle * 10) / 10,
            angleLabel: 'Knee angle at bottom',
            requiredAngle: THRESHOLD_BOTTOM,
            standardLabel: 'Hip crease must pass below knee (angle < 90°)',
            standardMet: isGoodRep,
            faultType,
            faultLabel: faultType === 'DEPTH' ? 'Insufficient depth' : '',
            trackingQuality,
          };

          hitDepth = false;
          bottomAngle = 180;
          return { repComplete: true, verdict };
        }
        // Went back down without completing — return to descending
        if (kneeAngle < 130) {
          phase = 'DESCENDING';
          lastTransitionTime = now;
        }
        break;
    }

    return {};
  };
}
