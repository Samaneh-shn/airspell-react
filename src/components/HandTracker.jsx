import React, { useEffect, useRef } from 'react';
import useHandpose from '../hooks/useHandpose';
import { smoothPoint } from '../utils/smoothing';

export default function HandTracker({
  videoRef,
  canvasRef,
  drawingMode,
  paths,
  setPaths,
  currentPath,
  setCurrentPath,
  setFeedback
}) {
  const smoothedPoint = useRef(null);
  const lastTime = useRef(Date.now());
  const model = useHandpose(); // detector

  // Start webcam once, then sync real sizes to <video> and <canvas>
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'user',
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });
        const video = videoRef.current;
        video.srcObject = stream;

        // Wait until dimensions are known
        await new Promise((resolve) => {
          if (video.readyState >= 1) resolve();
          else video.addEventListener('loadedmetadata', resolve, { once: true });
        });

        if (cancelled) return;

        await video.play();

        // Sync DOM element sizes to actual camera frame
        const w = video.videoWidth || 640;
        const h = video.videoHeight || 480;
        video.width = w;   // so WebGL gets a non-zero source
        video.height = h;

        const canvas = canvasRef.current;
        canvas.width = w;  // avoid “Framebuffer is incomplete: zero size”
        canvas.height = h;

        setFeedback('Model loaded! Press "Toggle Draw Mode" to start.');
      } catch (e) {
        setFeedback('Error accessing webcam: ' + e.message);
      }
    })();
    return () => { cancelled = true; };
  }, [videoRef, canvasRef, setFeedback]);

  // Detection + drawing loop (guard against 0×0 frames)
  useEffect(() => {
    if (!model) return;
    let rafId;

    const detectOnce = async () => {
      try {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        // Guard: wait until we actually have pixels
        if (
          !video ||
          video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
          !video.videoWidth ||
          !video.videoHeight
        ) {
          rafId = requestAnimationFrame(detectOnce);
          return;
        }

        const hands = await model.estimateHands(video, { flipHorizontal: true });

        if (hands.length > 0) {
          const tipKP = hands[0].keypoints?.find(kp => kp.name === 'index_finger_tip');
          if (tipKP) {
            const cw = canvas.width;
            const ch = canvas.height;
            const rawX = Math.max(0, Math.min(tipKP.x, cw));
            const rawY = Math.max(0, Math.min(tipKP.y, ch));

            const sm = smoothPoint(smoothedPoint.current, { x: rawX, y: rawY });
            smoothedPoint.current = sm;

            if (drawingMode) {
              const now = Date.now();
              const lastPoint = currentPath[currentPath.length - 1] || {};
              const distX = Math.abs(sm.x - (lastPoint.x ?? sm.x + 999));
              const distY = Math.abs(sm.y - (lastPoint.y ?? sm.y + 999));
              if ((distX > 5 || distY > 5) && now - lastTime.current > 40) {
                setCurrentPath(cp => [...cp, sm]);
                lastTime.current = now;
              }
            }
          }
        }

        redrawCanvas();
        rafId = requestAnimationFrame(detectOnce);
      } catch (err) {
        // These show up if a frame sneaks in as 0×0; just retry next frame
        const msg = String(err?.message || err);
        if (
          msg.includes('Framebuffer is incomplete') ||
          msg.includes('texImage2D') ||
          msg.includes('roi->width > 0') ||
          msg.includes('memory access out of bounds') ||
          msg.includes('abort')
        ) {
          rafId = requestAnimationFrame(detectOnce);
          return;
        }
        console.error('Detection stopped:', err);
        rafId = requestAnimationFrame(detectOnce);
      }
    };

    const redrawCanvas = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = '#3498db';
      ctx.lineWidth = 5;
      paths.forEach((path) => {
        if (path.length > 1) {
          ctx.beginPath();
          ctx.moveTo(path[0].x, path[0].y);
          path.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
          ctx.stroke();
        }
      });

      if (drawingMode && currentPath.length > 1) {
        ctx.beginPath();
        ctx.moveTo(currentPath[0].x, currentPath[0].y);
        currentPath.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
        ctx.stroke();
      }

      if (smoothedPoint.current && drawingMode) {
        ctx.beginPath();
        ctx.arc(smoothedPoint.current.x, smoothedPoint.current.y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = '#e74c3c';
        ctx.fill();
      }
    };

    detectOnce();
    return () => cancelAnimationFrame(rafId);
  }, [model, videoRef, canvasRef, drawingMode, paths, currentPath, setCurrentPath]);

  return null;
}
