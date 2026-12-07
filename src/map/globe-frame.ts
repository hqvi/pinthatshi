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
  ink.fillStyle = '#f4e9cd'; ink.fill('evenodd');
  // Antique navigation chart occupies only the paper outside the actual sphere.
  ink.save(); ink.clip('evenodd');
  ink.strokeStyle = '#947b4c40'; ink.lineWidth = .7;
  for (const [cx, cy] of [[width * .15, height * .2], [width * .85, height * .8]]) {
    for (let step = 0; step < 16; step++) {
      const angle = step * Math.PI / 8, length = Math.hypot(width, height);
      ink.beginPath(); ink.moveTo(cx - Math.cos(angle) * length, cy - Math.sin(angle) * length);
      ink.lineTo(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length); ink.stroke();
    }
    for (const radius of [24, 32, 44]) { ink.beginPath(); ink.arc(cx, cy, radius, 0, Math.PI * 2); ink.stroke(); }
    for (let step = 0; step < 8; step++) {
      const angle = step * Math.PI / 4, long = step % 2 === 0 ? 39 : 24;
      ink.beginPath(); ink.moveTo(cx + Math.cos(angle) * long, cy + Math.sin(angle) * long);
      ink.lineTo(cx + Math.cos(angle + .5) * 7, cy + Math.sin(angle + .5) * 7);
      ink.lineTo(cx, cy); ink.closePath(); ink.fillStyle = '#80663c55'; ink.fill(); ink.stroke();
    }
  }
  ink.strokeStyle = '#80663c60'; ink.strokeRect(9.5, 9.5, width - 19, height - 19);
  ink.strokeRect(14.5, 14.5, width - 29, height - 29);
  ink.restore();
  ink.beginPath(); ink.arc(x, y, rim.radius, 0, Math.PI * 2); ink.strokeStyle = '#3a2c1d'; ink.lineWidth = 1; ink.stroke();
}

export function visibleGlobeRadius(map: LibreMap): number { return globeHorizon(map.getCenter(), point => map.project(point))?.radius ?? 0; }
