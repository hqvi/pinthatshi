import type { Map as LibreMap } from 'maplibre-gl';
import { coordinateLabel } from './grid.ts';
import { prepareCanvas } from './grid-renderer.ts';

/** The globe stays inside its meridian ring while the surface zooms beneath it. */
export function globeFrameRadius(width: number, height: number): number {
  return Math.max(0, Math.min(Math.min(width, height) * .4, Math.min(width, height) / 2 - 44));
}
export function paintGlobeFrame(canvas: HTMLCanvasElement, map: LibreMap) {
  const width = map.getContainer().clientWidth, height = map.getContainer().clientHeight;
  const ink = prepareCanvas(canvas, width, height);
  if (!ink || map.getProjection()?.type !== 'vertical-perspective') return;
  const x = width / 2, y = height / 2, radius = globeFrameRadius(width, height);
  if (!radius) return;
  ink.beginPath(); ink.rect(0, 0, width, height); ink.moveTo(x + radius, y); ink.arc(x, y, radius, 0, Math.PI * 2);
  ink.fillStyle = '#f4e9cd'; ink.fill('evenodd');
  // A stationary graduated meridian ring; no pedestal, and no restriction on rotation.
  ink.save(); ink.beginPath(); ink.rect(0, 0, width, height); ink.arc(x, y, radius + 1, 0, Math.PI * 2, true); ink.clip('evenodd');
  ink.translate(x, y); ink.rotate(-18 * Math.PI / 180);
  const brass = ink.createLinearGradient(-radius, -radius, radius, radius);
  brass.addColorStop(0, '#6e5a30'); brass.addColorStop(.4, '#b9a578'); brass.addColorStop(.7, '#8b7545'); brass.addColorStop(1, '#5d4927');
  ink.beginPath(); ink.arc(0, 0, radius + 20, Math.PI / 2, Math.PI * 1.5); ink.strokeStyle = brass; ink.lineWidth = 12; ink.stroke();
  ink.beginPath(); ink.arc(0, 0, radius + 20, Math.PI * 1.5, Math.PI * 2.5); ink.strokeStyle = '#867346'; ink.lineWidth = 1; ink.stroke();
  ink.font = '20px VT323, monospace'; ink.textAlign = 'center'; ink.textBaseline = 'middle';
  for (let degrees = 90; degrees <= 270; degrees += 5) {
    const angle = degrees * Math.PI / 180, major = degrees % 30 === 0;
    ink.beginPath(); ink.moveTo(Math.cos(angle) * (radius + 15), Math.sin(angle) * (radius + 15));
    ink.lineTo(Math.cos(angle) * (radius + (major ? 27 : 22)), Math.sin(angle) * (radius + (major ? 27 : 22)));
    ink.strokeStyle = '#46391f'; ink.lineWidth = 1; ink.stroke();
    if (major) {
      ink.save(); ink.translate(Math.cos(angle) * (radius + 40), Math.sin(angle) * (radius + 40)); ink.rotate(18 * Math.PI / 180);
      ink.fillStyle = '#2b2118'; ink.fillText(coordinateLabel(degrees - 180, true), 0, 0); ink.restore();
    }
  }
  for (const angle of [Math.PI / 2, Math.PI * 1.5]) {
    ink.beginPath(); ink.arc(Math.cos(angle) * (radius + 20), Math.sin(angle) * (radius + 20), 6, 0, Math.PI * 2); ink.fillStyle = '#806b3d'; ink.fill(); ink.strokeStyle = '#45351b'; ink.stroke();
  }
  ink.restore();
  ink.save(); ink.beginPath(); ink.arc(x, y, radius, 0, Math.PI * 2); ink.clip();
  const shade = ink.createRadialGradient(x - radius * .35, y - radius * .4, radius * .1, x, y, radius * 1.1);
  shade.addColorStop(0, '#fff9e817'); shade.addColorStop(.65, '#2b211800'); shade.addColorStop(1, '#2b211847');
  ink.fillStyle = shade; ink.fillRect(x - radius, y - radius, radius * 2, radius * 2); ink.restore();
  ink.beginPath(); ink.arc(x, y, radius, 0, Math.PI * 2); ink.strokeStyle = '#65583d'; ink.lineWidth = 1; ink.stroke();
}
