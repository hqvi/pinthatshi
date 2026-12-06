import mouseLeft from '../assets/controls/mouse-left.png';

export function MapControlsGuide() {
  return <div className="map-controls-guide" aria-label="Map controls">
    <div className="mouse-controls"><span><img src={mouseLeft} width="24" height="24" alt="Left mouse button" />pin</span><span className="control-separator">·</span><span><kbd>SPACE</kbd> hint</span><span><kbd>ENTER</kbd> drop</span></div>
    <span className="touch-controls">Tap to pin · Pinch to zoom · Drag to turn</span>
  </div>;
}
