import React, { useRef, useState } from 'react';
import HandTracker from './components/HandTracker';
import CanvasDrawer from './components/CanvasDrawer';
import Controls from './components/Controls';
import Feedback from './components/Feedback';
import './styles.css';

export default function App() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  // Only once true does HandTracker mount
  const [trackingStarted, setTrackingStarted] = useState(false);

  // Drawing state
  const [drawingMode, setDrawingMode]     = useState(false);
  const [paths, setPaths]                 = useState([]);    // array of completed strokes
  const [currentPath, setCurrentPath]     = useState([]);    // points for the ongoing stroke
  const [undoStack, setUndoStack]         = useState([]);
  const [redoStack, setRedoStack]         = useState([]);

  // User feedback
  const [feedback, setFeedback] = useState(
    'Press "Start Tracking" to begin.'
  );

  // 1️⃣ Start Tracking (only initializes webcam & model; does NOT clear drawings)
  const handleStartTracking = () => {
    if (!trackingStarted) {
      setTrackingStarted(true);
      setFeedback('Tracking started! Press "Toggle Draw Mode" to draw.');
    }
  };

  // 2️⃣ Toggle Draw Mode: ON → start a new path; OFF → finalize that path into `paths`
  const handleToggleDraw = () => {
    if (!drawingMode) {
      // Was OFF → turn ON: begin fresh currentPath and placeholder in paths
      setDrawingMode(true);
      setFeedback('Drawing mode ON. Move your finger to draw.');
      setCurrentPath([]);
      setPaths(prev => [...prev, []]);
    } else {
      // Was ON → turn OFF: commit currentPath into last entry of paths
      setDrawingMode(false);
      setFeedback('Drawing mode OFF. Press again to resume.');
      setPaths(prev => {
        if (prev.length === 0) return prev;
        const updated = [...prev];
        updated[updated.length - 1] = currentPath;
        return updated;
      });
      setCurrentPath([]); // reset for next time
    }
  };

  // 3️⃣ Undo last stroke
  const undo = () => {
    setPaths(prev => {
      if (prev.length === 0) return prev;
      const copy = [...prev];
      const last = copy.pop();
      if (last.length) {
        setUndoStack(us => [...us, last]);
        setRedoStack([]);
      }
      return copy;
    });
    setCurrentPath([]);
    setFeedback('Undo applied.');
  };

  // 4️⃣ Redo last undone stroke
  const redo = () => {
    setUndoStack(us => {
      if (us.length === 0) return us;
      const copy = [...us];
      const stroke = copy.pop();
      setPaths(ps => [...ps, stroke]);
      setRedoStack([]);
      return copy;
    });
    setCurrentPath([]);
    setFeedback('Redo applied.');
  };

  // 5️⃣ Clear everything
  const clearCanvas = () => {
    setDrawingMode(false);
    setPaths([]);
    setCurrentPath([]);
    setUndoStack([]);
    setRedoStack([]);
    setFeedback('Canvas cleared.');
  };

  // 6️⃣ Export as PNG
  const exportImage = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'airspell-drawing.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="app">
      <h1>AirSpell: Draw with Your Finger</h1>

      {/* Mirrored webcam */}
      <video
        ref={videoRef}
        width={640}
        height={480}
        autoPlay
        muted
        playsInline
        style={{ transform: 'scaleX(-1)' }}
      />

      {/* Canvas */}
      <CanvasDrawer
        canvasRef={canvasRef}
        paths={paths}
        currentPath={currentPath}
        drawingMode={drawingMode}
      />

      {/* Feedback */}
      <Feedback text={feedback} />

      {/* Controls */}
      <Controls
        onStart={handleStartTracking}
        onToggleDraw={handleToggleDraw}
        onUndo={undo}
        onRedo={redo}
        onClear={clearCanvas}
        onExport={exportImage}
      />

      {/* HandTracker only mounts once trackingStarted is true */}
      {trackingStarted && (
        <HandTracker
          videoRef={videoRef}
          canvasRef={canvasRef}
          drawingMode={drawingMode}
          paths={paths}
          setPaths={setPaths}
          currentPath={currentPath}
          setCurrentPath={setCurrentPath}
          setFeedback={setFeedback}
        />
      )}
    </div>
  );
}
