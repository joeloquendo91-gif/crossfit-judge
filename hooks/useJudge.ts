import { useRef, useCallback } from 'react';
import { Movement, Keypoint } from '../types';
import { createSquatAnalyzer } from '../logic/squat';
import { createPullupAnalyzer } from '../logic/pullup';
import { useRepCounter } from './useRepCounter';
import { useTrackingQuality } from './useTrackingQuality';

export function useJudge(movement: Movement) {
  // Analyzer is created once and persists across renders (stateful closure)
  const analyzerRef = useRef(
    movement === 'squat' ? createSquatAnalyzer() : createPullupAnalyzer()
  );

  const { quality, update: updateTracking } = useTrackingQuality(movement);
  const counter = useRepCounter(analyzerRef.current);

  const processFrame = useCallback(
    (keypoints: Keypoint[], timestamp: number) => {
      const currentQuality = updateTracking(keypoints);

      // Pause judging when tracking is lost
      if (currentQuality === 'LOST') return;

      counter.processLandmarks(keypoints, timestamp, currentQuality);
    },
    [updateTracking, counter.processLandmarks]
  );

  return {
    repCount: counter.repCount,
    noRepCount: counter.noRepCount,
    repLog: counter.repLog,
    lastVerdict: counter.lastVerdict,
    trackingQuality: quality,
    processFrame,
    reset: counter.reset,
  };
}
