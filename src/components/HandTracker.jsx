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
  const model = useHandpose(videoRef);

  // once on mount: start webcam + notify
  useEffect(() => {
    async function setup() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 }
        });
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setFeedback('Model loaded! Press "Toggle Draw Mode" to start.');
      } catch (e) {
        setFeedback('Error accessing webcam: ' + e.message);
      }
    }
    setup();
  }, [videoRef, setFeedback]);

  // detection + drawing loop
  useEffect(() => {
    if (!model || !videoRef.current) return;
    let rafId;

    async function detectOnce() {
      try {
        const preds = await model.estimateHands(videoRef.current);

        if (preds.length > 0) {
          const tip = preds[0].landmarks[8];

          // clamp to canvas dimensions
          const cw = canvasRef.current.width;
          const ch = canvasRef.current.height;
          const rawX = Math.max(0, Math.min(tip[0], cw));
          const rawY = Math.max(0, Math.min(tip[1], ch));

          // ### FLIP your drawing X to match the mirrored video ###
          const x = cw - rawX;
          const y = rawY;

          // smoothing
          const sm = smoothPoint(smoothedPoint.current, { x, y });
          smoothedPoint.current = sm;

          // if in drawing mode, append points
          if (drawingMode) {
            const now = Date.now();
            const lastPoint = currentPath[currentPath.length - 1] || {};
            const distX = Math.abs(sm.x - lastPoint.x);
            const distY = Math.abs(sm.y - lastPoint.y);

            if (
              (!lastPoint.x || distX > 5 || distY > 5) &&
              now - lastTime.current > 40
            ) {
              setCurrentPath((cp) => [...cp, sm]);
              lastTime.current = now;
            }
          }
        }

        // draw everything
        redrawCanvas();
        rafId = requestAnimationFrame(detectOnce);
      } catch (err) {
        console.error('Detection stopped:', err);
      }
    }

    function redrawCanvas() {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      // semi‑opaque white background
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      // draw saved paths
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

      // draw current path if drawing
      if (drawingMode && currentPath.length > 1) {
        ctx.beginPath();
        ctx.moveTo(currentPath[0].x, currentPath[0].y);
        currentPath.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
        ctx.stroke();
      }

      // draw fingertip indicator
      if (smoothedPoint.current && drawingMode) {
        ctx.beginPath();
        ctx.arc(
          smoothedPoint.current.x,
          smoothedPoint.current.y,
          8,
          0,
          2 * Math.PI
        );
        ctx.fillStyle = '#e74c3c';
        ctx.fill();
      }
    }

    detectOnce();
    return () => cancelAnimationFrame(rafId);
  }, [
    model,
    videoRef,
    canvasRef,
    drawingMode,
    paths,
    currentPath,
    setCurrentPath
  ]);

  return null;
}
