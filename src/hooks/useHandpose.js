import { useEffect, useState } from 'react';
import * as tf from '@tensorflow/tfjs-core';                // core only
import '@tensorflow/tfjs-backend-webgl';                     // register WebGL backend
import '@tensorflow/tfjs-backend-cpu';                       // register CPU backend
import * as handpose from '@tensorflow-models/handpose';

export default function useHandpose(videoRef) {
  const [model, setModel] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function loadModel() {
      // 1️⃣ Try WebGL
      try {
        await tf.setBackend('webgl');
        await tf.ready();
        console.log('➤ Using WebGL backend');
      } catch (webglError) {
        console.warn('⚠️ WebGL failed, falling back to CPU:', webglError);
        await tf.setBackend('cpu');
        await tf.ready();
        console.log('➤ Using CPU backend');
      }

      // 2️⃣ Load the handpose model from your public folder
      try {
        const m = await handpose.load({
          modelUrl: `${process.env.PUBLIC_URL}/handpose_model/model.json`
        });
        if (isMounted) {
          setModel(m);
          console.log('✅ Handpose model loaded');
        }
      } catch (loadError) {
        console.error('❌ Error loading Handpose model:', loadError);
      }
    }

    loadModel();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!model || !videoRef.current) return;
    let rafId;

    async function detectOnce() {
      try {
        const preds = await model.estimateHands(videoRef.current);
        // …put your landmarks somewhere or draw them…
        rafId = requestAnimationFrame(detectOnce);
      } catch (detectError) {
        console.error('⚠️ Detection loop halted:', detectError);
        // don’t re-schedule—this stops the infinite shader‑fail loop
      }
    }

    detectOnce();
    return () => cancelAnimationFrame(rafId);
  }, [model, videoRef]);

  return model;
}
