import mouseLeft from '../assets/controls/mouse-left.png';
import mouseRight from '../assets/controls/mouse-right.png';
import type { Variant } from '../game/variants';
export function MapControlsGuide({mode}:{mode:Variant|'match'}) {
 if(mode==='match')return <div className="map-controls-guide" aria-label="Game controls">Choose a flag</div>;
 const map=mode!=='outline';
 return <div className="map-controls-guide" aria-label="Game controls"><div className="mouse-controls">{mode==='find'?<span><img src={mouseLeft} width="24" height="24" alt="Left mouse button"/>pin</span>:<span><kbd>Aa</kbd>type a name</span>}{map?<span><img src={mouseRight} width="24" height="24" alt="Right mouse button"/>1× zoom</span>:null}</div><span className="touch-controls">{mode==='find'?'Tap to pin · Pinch to zoom':map?'Type a name · Pinch to zoom':'Type the country name'}</span></div>;
}
