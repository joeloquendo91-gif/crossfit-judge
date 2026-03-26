import { useState, useCallback } from 'react';
import { FrameAnalyzer, Keypoint, RepVerdict, TrackingQuality } from '../types';

export function useRepCounter(analyzeFrame: FrameAnalyzer) {
  const [repCount, setRepCount] = useState(0);
  const [noRepCount, setNoRepCount] = useState(0);
  const [repLog, setRepLog] = useState<RepVerdict[]>([]);
  const [lastVerdict, setLastVerdict] = useState<RepVerdict | null>(null);

  const processLandmarks = useCallback(
    (keypoints: Keypoint[], timestamp: number, trackingQuality: TrackingQuality) => {
      const result = analyzeFrame(keypoints, timestamp, trackingQuality);

      if (result.repComplete && result.verdict) {
        const verdict = result.verdict;
        if (verdict.result === 'GOOD') {
          setRepCount(c => c + 1);
        } else {
          setNoRepCount(c => c + 1);
        }
        setRepLog(log => [...log, verdict]);
        setLastVerdict(verdict);
      }
    },
    [analyzeFrame]
  );

  const reset = useCallback(() => {
    setRepCount(0);
    setNoRepCount(0);
    setRepLog([]);
    setLastVerdict(null);
  }, []);

  return { repCount, noRepCount, repLog, lastVerdict, processLandmarks, reset };
}
