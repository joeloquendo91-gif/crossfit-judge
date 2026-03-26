// WebView-based pose detection.
// TF.js + MoveNet runs inside a browser context (WebView) — zero native deps.
// This hook just tracks ready/error state; the WebView ref and message handler
// are wired directly in camera.tsx.

import { useState, useCallback } from 'react';
import { Keypoint, TrackingQuality } from '../types';

type PoseDetectionState = {
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
};

type WebViewMessage = {
  type: 'READY' | 'KEYPOINTS' | 'ERROR';
  keypoints?: Array<{ name: string; x: number; y: number; score: number }>;
  quality?: TrackingQuality;
  message?: string;
};

export function usePoseDetection() {
  const [state, setState] = useState<PoseDetectionState>({
    isReady: false,
    isLoading: true,
    error: null,
  });

  // Parse a raw WebView message string and return structured data
  const handleWebViewMessage = useCallback(
    (raw: string): { keypoints: Keypoint[]; quality: TrackingQuality } | null => {
      try {
        const msg: WebViewMessage = JSON.parse(raw);

        if (msg.type === 'READY') {
          setState({ isReady: true, isLoading: false, error: null });
          return null;
        }

        if (msg.type === 'ERROR') {
          setState({ isReady: false, isLoading: false, error: msg.message ?? 'Unknown error' });
          return null;
        }

        if (msg.type === 'KEYPOINTS' && msg.keypoints) {
          return {
            keypoints: msg.keypoints,
            quality: msg.quality ?? 'LOST',
          };
        }
      } catch (e) {
        console.warn('[usePoseDetection] bad message', raw);
      }
      return null;
    },
    []
  );

  return { ...state, handleWebViewMessage };
}
