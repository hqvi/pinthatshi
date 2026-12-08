import type { Map as LibreMap } from 'maplibre-gl';

type Point = { x: number; y: number };
type Center = { lng: number; lat: number };
type Project = (coordinate: [number, number]) => Point;

/** Find the visible sphere's rim through the renderer's public projection. */
export function globeHorizon(center: Center, project: Project): { center: Point; radius: number } | null {
  const origin = project([center.lng, center.lat]);
  const latitude = center.lat * Math.PI / 180;
  const radiusAt = (distance: number) => {
    const lat = Math.asin(Math.sin(latitude) * Math.cos(distance));
    const lon = center.lng * Math.PI / 180 + Math.atan2(Math.sin(distance) * Math.cos(latitude), Math.cos(distance) - Math.sin(latitude) * Math.sin(lat));
    const point = project([lon * 180 / Math.PI, lat * 180 / Math.PI]);
    return Math.hypot(point.x - origin.x, point.y - origin.y);
  };
  // Perspective radial distance has one maximum before the back hemisphere.
  let low = 0, high = Math.PI / 2;
  for (let iteration = 0; iteration < 28; iteration++) {
    const first = low + (high - low) / 3, second = high - (high - low) / 3;
    if (radiusAt(first) < radiusAt(second)) low = first; else high = second;
  }
  const radius = radiusAt((low + high) / 2);
  return [origin.x, origin.y, radius].every(Number.isFinite) && radius > 0 ? { center: origin, radius } : null;
}

export function paintGlobeFrame(canvas: HTMLCanvasElement, map: LibreMap) {
  const width = map.getContainer().clientWidth, height = map.getContainer().clientHeight;
  const pixelRatio = window.devicePixelRatio || 1;
  const backingWidth = Math.round(width * pixelRatio), backingHeight = Math.round(height * pixelRatio);
  if (canvas.width !== backingWidth || canvas.height !== backingHeight) { canvas.width = backingWidth; canvas.height = backingHeight; }
  const ink = canvas.getContext('2d');
  if (!ink) return;
  ink.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0); ink.clearRect(0, 0, width, height);
  if (map.getProjection()?.type !== 'vertical-perspective' || map.getZoom() > 4) return;
  const rim = globeHorizon(map.getCenter(), point => map.project(point));
  if (!rim) return;
  const { x, y } = rim.center;
  ink.beginPath(); ink.rect(0, 0, width, height); ink.moveTo(x + rim.radius, y); ink.arc(x, y, rim.radius, 0, Math.PI * 2);
  ink.fillStyle = '#172b38'; ink.fill('evenodd');
  // Fixed pixel stars replace the old rhumb lines, compass roses and chart frame.
  ink.save(); ink.clip('evenodd');
  let seed=197;
  for(let i=0;i<Math.ceil(width*height/900);i++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;const sx=seed%Math.max(1,Math.floor(width));
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;const sy=seed%Math.max(1,Math.floor(height));
    ink.fillStyle=i%13===0?'#ecdfb9bb':'#a9c3c955';const size=i%23===0?2:1;ink.fillRect(sx,sy,size,size);
  }
  ink.restore();
  ink.beginPath(); ink.arc(x, y, rim.radius, 0, Math.PI * 2); ink.strokeStyle = '#3a2c1d'; ink.lineWidth = 1; ink.stroke();
}

export function visibleGlobeRadius(map: LibreMap): number { return globeHorizon(map.getCenter(), point => map.project(point))?.radius ?? 0; }
