import { useState, useCallback } from 'react';
import { Keypoint, Movement, TrackingQuality } from '../types';
import { getKP } from '../utils/landmarks';

const REQUIRED_JOINTS: Record<Movement, string[]> = {
  squat: ['left_hip', 'left_knee', 'left_ankle', 'right_hip', 'right_knee', 'right_ankle'],
  pullup: ['left_shoulder', 'left_elbow', 'left_wrist', 'right_shoulder', 'right_elbow', 'right_wrist', 'nose'],
};

export function computeTrackingQuality(keypoints: Keypoint[], movement: Movement): TrackingQuality {
  const required = REQUIRED_JOINTS[movement];
  const scores = required.map(name => getKP(keypoints, name)?.score ?? 0);
  const minScore = Math.min(...scores);
  const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;

  if (minScore < 0.3) return 'LOST';
  if (avgScore < 0.6) return 'PARTIAL';
  return 'GOOD';
}

export function useTrackingQuality(movement: Movement) {
  const [quality, setQuality] = useState<TrackingQuality>('LOST');

  const update = useCallback((keypoints: Keypoint[]) => {
    const newQuality = computeTrackingQuality(keypoints, movement);
    setQuality(newQuality);
    return newQuality;
  }, [movement]);

  return { quality, update };
}
