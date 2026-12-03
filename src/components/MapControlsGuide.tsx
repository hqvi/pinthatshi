function Mouse({ button }: { button: 'left' | 'right' | 'wheel' }) {
  return <svg viewBox="0 0 12 16" width="12" height="16" aria-hidden="true" focusable="false">
    <path d="M6 1C3 1 1 3 1 6v4a5 5 0 0 0 10 0V6c0-3-2-5-5-5Z" fill="none" stroke="currentColor" />
    {button === 'left' ? <path d="M5.5 2C3 2 2 4 2 6h3.5Z" fill="currentColor" /> : button === 'right' ? <path d="M6.5 2C9 2 10 4 10 6H6.5Z" fill="currentColor" /> : <path d="M6 3v3" stroke="currentColor" strokeWidth="2" />}
    <path d="M1 7h10M6 1v6" fill="none" stroke="currentColor" />
  </svg>;
}

export function MapControlsGuide() {
  return <div className="map-controls-guide" aria-label="Map controls">
    <div className="mouse-controls"><span><Mouse button="left" />Left: pin</span><span><Mouse button="right" />Right: zoom</span><span><Mouse button="wheel" />Scroll: zoom</span><span>Drag: pan</span></div>
    <span className="touch-controls">Tap: pin · Pinch: zoom · Drag: pan</span>
  </div>;
}
