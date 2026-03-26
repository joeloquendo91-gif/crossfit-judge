import { FrameAnalyzer, FrameAnalyzeResult, Keypoint, RepVerdict, TrackingQuality } from '../types';
import { getAngle } from '../utils/angles';
import { getKP } from '../utils/landmarks';

const HANG_THRESHOLD = 160;   // elbow angle for dead hang
const TOP_THRESHOLD = 70;     // elbow angle for top of pull-up (chin over bar)
const DEBOUNCE_MS = 300;

type PullupPhase = 'HANGING' | 'PULLING' | 'TOP' | 'LOWERING';

export function createPullupAnalyzer(): FrameAnalyzer {
  let phase: PullupPhase = 'HANGING';
  let achievedHang = false;
  let achievedChin = false;
  let barY: number | null = null;
  let repCount = 0;
  let lastTransitionTime = 0;

  return function analyze(
    keypoints: Keypoint[],
    timestamp: number,
    trackingQuality: TrackingQuality
  ): FrameAnalyzeResult {
    const leftShoulder = getKP(keypoints, 'left_shoulder');
    const rightShoulder = getKP(keypoints, 'right_shoulder');
    const useRight = (rightShoulder?.score ?? 0) >= (leftShoulder?.score ?? 0);
    const side = useRight ? 'right' : 'left';

    const shoulder = getKP(keypoints, `${side}_shoulder`);
    const elbow = getKP(keypoints, `${side}_elbow`);
    const wrist = getKP(keypoints, `${side}_wrist`);
    const nose = getKP(keypoints, 'nose');

    if (!shoulder || !elbow || !wrist) return {};
    if (shoulder.score < 0.3 || elbow.score < 0.3 || wrist.score < 0.3) return {};

    const elbowAngle = getAngle(shoulder, elbow, wrist);
    const now = Date.now();

    console.log(`[pullup] phase=${phase} elbowAngle=${elbowAngle.toFixed(1)}`);

    if (now - lastTransitionTime < DEBOUNCE_MS) return {};

    // Anchor barY from average wrist position on first HANGING state
    if (phase === 'HANGING' && barY === null) {
      barY = wrist.y;
    }

    switch (phase) {
      case 'HANGING':
        if (elbowAngle >= HANG_THRESHOLD) achievedHang = true;
        if (elbowAngle < 140) {
          phase = 'PULLING';
          lastTransitionTime = now;
        }
        break;

      case 'PULLING':
        if (elbowAngle <= TOP_THRESHOLD) {
          // Check chin height — nose must be above barY
          const chinAboveBar = nose && barY !== null ? nose.y < barY : false;
          if (chinAboveBar) achievedChin = true;
          phase = 'TOP';
          lastTransitionTime = now;
        }
        break;

      case 'TOP':
        if (elbowAngle > TOP_THRESHOLD + 10) {
          phase = 'LOWERING';
          lastTransitionTime = now;
        }
        break;

      case 'LOWERING':
        if (elbowAngle >= HANG_THRESHOLD) {
          // Rep complete
          repCount++;
          phase = 'HANGING';
          lastTransitionTime = now;

          const chinFault = !achievedChin;
          const hangFault = !achievedHang;
          // Prioritise chin fault over hang fault
          const faultType = chinFault ? 'CHIN_HEIGHT' : hangFault ? 'FULL_HANG' : null;
          const isGoodRep = faultType === null;

          const verdict: RepVerdict = {
            rep: repCount,
            timestamp,
            result: isGoodRep ? 'GOOD' : 'NO_REP',
            movement: 'pullup',
            measuredAngle: Math.round(elbowAngle * 10) / 10,
            angleLabel: 'Elbow angle at bottom',
            requiredAngle: HANG_THRESHOLD,
            standardLabel: 'Arms fully extended at bottom (angle ≥ 160°)',
            standardMet: isGoodRep,
            faultType,
            faultLabel:
              faultType === 'CHIN_HEIGHT'
                ? 'Chin did not clear the bar'
                : faultType === 'FULL_HANG'
                ? 'Did not return to full dead hang'
                : '',
            trackingQuality,
          };

          achievedHang = false;
          achievedChin = false;
          return { repComplete: true, verdict };
        }
        break;
    }

    return {};
  };
}
