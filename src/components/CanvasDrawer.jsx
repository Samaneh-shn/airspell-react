import React from 'react';

export default function CanvasDrawer({ canvasRef }) {
  return (
    <canvas
      ref={canvasRef}
      width={640}
      height={480}
      style={{
        border: '2px dashed #3498db',
        borderRadius: '10px',
        backgroundColor: 'rgba(255,255,255,0.8)'
      }}
    />
  );
}
