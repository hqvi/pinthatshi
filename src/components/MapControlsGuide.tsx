import mouseLeft from '../assets/controls/mouse-left.png';
import mouseRight from '../assets/controls/mouse-right.png';

export function MapControlsGuide() {
  return <div className="map-controls-guide" aria-label="Map controls">
    <div className="mouse-controls"><span><img src={mouseLeft} width="24" height="24" alt="Left mouse button" />pin</span><span><img src={mouseRight} width="24" height="24" alt="Right mouse button" />1× zoom</span></div>
    <span className="touch-controls">Tap to pin · Pinch to zoom · Drag to turn</span>
  </div>;
}
