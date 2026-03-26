import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Canvas, Circle, Path, Skia } from '@shopify/react-native-skia';
import { Keypoint, TrackingQuality } from '../types';
import { SKELETON_CONNECTIONS, getKP } from '../utils/landmarks';

type Props = {
  keypoints: Keypoint[];
  trackingQuality: TrackingQuality;
  width: number;
  height: number;
};

const MIN_CONFIDENCE = 0.3;
const JOINT_RADIUS = 5;

const QUALITY_COLORS: Record<TrackingQuality, string> = {
  GOOD: '#69F0AE',
  PARTIAL: '#FFD740',
  LOST: '#FF5252',
};

export default function PoseOverlay({ keypoints, trackingQuality, width, height }: Props) {
  const color = QUALITY_COLORS[trackingQuality];

  // Build skeleton path
  const skeletonPath = Skia.Path.Make();
  for (const [nameA, nameB] of SKELETON_CONNECTIONS) {
    const kpA = getKP(keypoints, nameA);
    const kpB = getKP(keypoints, nameB);
    if (
      kpA && kpB &&
      kpA.score >= MIN_CONFIDENCE &&
      kpB.score >= MIN_CONFIDENCE
    ) {
      skeletonPath.moveTo(kpA.x, kpA.y);
      skeletonPath.lineTo(kpB.x, kpB.y);
    }
  }

  const visibleKeypoints = keypoints.filter(kp => kp.score >= MIN_CONFIDENCE);

  return (
    <Canvas style={[StyleSheet.absoluteFill, { width, height }]}>
      {/* Skeleton lines */}
      <Path
        path={skeletonPath}
        color={color}
        strokeWidth={2}
        style="stroke"
      />

      {/* Joint dots */}
      {visibleKeypoints.map(kp => (
        <Circle
          key={kp.name}
          cx={kp.x}
          cy={kp.y}
          r={JOINT_RADIUS}
          color={color}
        />
      ))}
    </Canvas>
  );
}
