import { useEffect, useState } from 'react';
import * as handPoseDetection from '@tensorflow-models/hand-pose-detection';

export default function useHandpose() {
  const [detector, setDetector] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const det = await handPoseDetection.createDetector(
          handPoseDetection.SupportedModels.MediaPipeHands,
          {
            runtime: 'mediapipe',
            modelType: 'lite',              // 'full' = heavier but sometimes steadier
            maxHands: 1,
            solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240',
          }
        );
        if (mounted) setDetector(det);
      } catch (e) {
        console.error('❌ createDetector failed:', e);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return detector;
}
