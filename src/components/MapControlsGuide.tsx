function Mouse({ button }: { button: 'left' | 'right' | 'wheel' }) {
  return <svg viewBox="0 0 16 20" width="16" height="20" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
    <path d="M5 0h6v1h2v2h1v13h-1v2h-2v1H5v-1H3v-2H2V3h1V1h2Z" fill="#2b2118"/>
    <path d="M5 1h6v1h1v2h1v12h-1v1h-1v1H5v-1H4v-1H3V4h1V2h1Z" fill="#f4e9cd"/>
    <path d="M4 10h8v5h-1v2H5v-2H4Z" fill="#d5c39c"/>
    <path d="M7 1h1v7H3v1h10V8H8V1Z" fill="#2b2118"/>
    {button==='left'?<path d="M5 2h2v5H4V4h1Z" fill="#c0362d"/>:button==='right'?<path d="M9 2h2v2h1v3H9Z" fill="#198e91"/>:<path d="M7 2h2v5H7Z" fill="#efb731"/>}
    <path d="M5 2h1v2H5Z" fill="#fff8e5"/>
  </svg>;
}

function Pan() {
  return <svg viewBox="0 0 16 20" width="16" height="20" shapeRendering="crispEdges" aria-hidden="true" focusable="false"><path d="M7 1h2v2h2v2H9v4h3V7h2v2h2v2h-2v2h-2v-2H9v4h2v2H9v2H7v-2H5v-2h2v-4H4v2H2v-2H0V9h2V7h2v2h3V5H5V3h2Z" fill="#24394c"/><path d="M7 4h2v5h4v2H9v5H7v-5H3V9h4Z" fill="#3ba8ac"/></svg>;
}

export function MapControlsGuide() {
  return <div className="map-controls-guide" aria-label="Map controls">
    <div className="mouse-controls"><span><Mouse button="left" />Left: pin</span><span><Mouse button="right" />Right: zoom</span><span><Mouse button="wheel" />Wheel: zoom</span><span><Pan/>Drag: pan</span></div>
    <span className="touch-controls">Tap: pin · Pinch: zoom · Drag: pan</span>
  </div>;
}
