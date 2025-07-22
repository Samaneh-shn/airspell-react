import React from 'react';

export default function Controls({
  onStart, onToggleDraw, onUndo, onRedo, onClear, onExport
}) {
  return (
    <div>
      <button className="button" onClick={onStart}>✍️ Start Tracking</button>
      <button className="button" onClick={onToggleDraw}>🔁 Toggle Draw Mode</button>
      <button className="button" onClick={onUndo}>↩️ Undo</button>
      <button className="button" onClick={onRedo}>↪️ Redo</button>
      <button className="button" onClick={onClear}>🧼 Clear Canvas</button>
      <button className="button" onClick={onExport}>🖼 Export as PNG</button>
    </div>
  );
}
