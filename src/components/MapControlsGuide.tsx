import mouseLeft from '../assets/controls/mouse-left.png';
import mouseRight from '../assets/controls/mouse-right.png';
import mouseWheel from '../assets/controls/mouse-wheel.png';
import pan from '../assets/controls/pan.png';

export function MapControlsGuide() {
  return <div className="map-controls-guide" aria-label="Map controls">
    <div className="mouse-controls"><span aria-label="Left mouse button: pin a country"><img src={mouseLeft} width="24" height="24" alt=""/>pin</span><span aria-label="Right mouse button: zoom in"><img src={mouseRight} width="24" height="24" alt=""/>zoom</span><span aria-label="Mouse wheel: zoom"><img src={mouseWheel} width="24" height="24" alt=""/>zoom</span><span aria-label="Drag the map to pan"><img src={pan} width="24" height="24" alt=""/>pan</span></div>
    <span className="touch-controls">Tap: pin · Pinch: zoom · Drag: pan</span>
  </div>;
}
