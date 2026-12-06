import type { Map as LibreMap } from 'maplibre-gl';
import { globeFrameRadius } from './globe-frame.ts';
import { prepareCanvas } from './grid-renderer.ts';
import { shapeMetrics } from './geometry.ts';
import type { Geography } from './geography';
import { mercatorY } from './cartography.ts';
import type { Session } from '../game/session';
import type { PlaceShape } from './geometry.ts';

const ringExtents = new WeakMap<object, number>();
export function hintRing(map: Pick<LibreMap, 'project' | 'getCenter'>, feature: PlaceShape) {
  const [west, south, east, north] = shapeMetrics(feature).bounds;
  const mid = (west + east) / 2;
  const offset = Math.round((map.getCenter().lng - mid) / 360) * 360;
  const nw = map.project([west + offset, north]), se = map.project([east + offset, south]);
  let extent = ringExtents.get(feature.geometry);
  if (extent === undefined) {
    const cy = (mercatorY(north) + mercatorY(south)) / 2;
    const dx = Math.max((east - west) / 2, 1e-9), dy = Math.max(Math.abs(mercatorY(south) - mercatorY(north)) / 2, 1e-9);
    const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
    extent = 1;
    for (const polygon of polygons) for (const point of polygon[0]) {
      const lon = point[0] + Math.round((mid - point[0]) / 360) * 360;
      extent = Math.max(extent, Math.hypot((lon - mid) / dx, (mercatorY(point[1]) - cy) / dy));
    }
    ringExtents.set(feature.geometry, extent);
  }
  return { x: (nw.x + se.x) / 2, y: (nw.y + se.y) / 2,
    rx: Math.abs(se.x - nw.x) / 2 * extent + 12,
    ry: Math.abs(se.y - nw.y) / 2 * extent + 12 };
}
export function directionAngle(from: readonly number[], to: readonly number[]) {
  const x = (((to[0] - from[0] + 180) % 360) + 360) % 360 - 180;
  const y = (mercatorY(to[1]) - mercatorY(from[1])) * 360;
  return Math.atan2(y,x);
}

export function arrowFeedback(map: Pick<LibreMap, 'project' | 'getCenter'>, from: readonly number[], to: readonly number[]) {
  const longitude = from[0] + Math.round((map.getCenter().lng - from[0]) / 360) * 360;
  const delta = (((to[0] - from[0] + 180) % 360) + 360) % 360 - 180;
  const start = map.project([longitude, from[1]]), end = map.project([longitude + delta, to[1]]);
  const radians = Math.PI / 180, lat = (to[1] - from[1]) * radians;
  const haversine = Math.sin(lat / 2) ** 2 + Math.cos(from[1] * radians) * Math.cos(to[1] * radians) * Math.sin(delta * radians / 2) ** 2;
  const distanceKm = 12742 * Math.asin(Math.sqrt(Math.max(0, Math.min(1, haversine))));
  // Distance, rather than screen zoom, determines the warm/cold color.
  const warmth = Math.min(1, Math.log1p(distanceKm / 40) / Math.log1p(2500 / 40));
  const colors = [[141,189,67], [255,184,28], [228,91,71]];
  const index = warmth < .5 ? 0 : 1, mix = warmth < .5 ? warmth * 2 : warmth * 2 - 1;
  const color = '#' + colors[index].map((value, i) => Math.round(value + (colors[index + 1][i] - value) * mix).toString(16).padStart(2,'0')).join('');
  const distance = Math.hypot(end.x - start.x, end.y - start.y);
  return { start, angle: Math.atan2(end.y-start.y, end.x-start.x), length: Math.min(112, distance * .45), color, distanceKm };
}

export function feedbackBounds(map: Pick<LibreMap, 'project' | 'getCenter'>, data: Geography, wrong: Session['lastWrong'], targetId?: string, location = false) {
  const target = data.features.find(f => f.properties.id === targetId);
  const bounds: {x:number;y:number;width:number;height:number}[] = [];
  if (!target) return bounds;
  if (location) {
    const ring=hintRing(map,target);
    bounds.push({x:ring.x-ring.rx-5,y:ring.y-ring.ry-5,width:ring.rx*2+10,height:ring.ry*2+10});
  }
  if (wrong) {
    const arrow=arrowFeedback(map,wrong.point,shapeMetrics(target).anchor);
    const x=arrow.start.x+Math.cos(arrow.angle)*arrow.length,y=arrow.start.y+Math.sin(arrow.angle)*arrow.length;
    bounds.push({x:Math.min(x,arrow.start.x)-8,y:Math.min(y,arrow.start.y)-8,width:Math.abs(x-arrow.start.x)+16,height:Math.abs(y-arrow.start.y)+16});
  }
  return bounds;
}
export function paintFeedback(canvas: HTMLCanvasElement, map: LibreMap, data: Geography, locationId?: string) {
  const ctx = prepareCanvas(canvas, map.getContainer().clientWidth, map.getContainer().clientHeight); if (!ctx) return;
  ctx.save();
  if (map.getProjection()?.type !== 'mercator') { ctx.beginPath(); ctx.arc(map.getContainer().clientWidth / 2, map.getContainer().clientHeight / 2, globeFrameRadius(map.getContainer().clientWidth,map.getContainer().clientHeight),0,Math.PI*2); ctx.clip(); }
  const project = (point: readonly number[]) => map.project([point[0]+Math.round((map.getCenter().lng-point[0])/360)*360,point[1]]);
  const target = data.features.find(f => f.properties.id === locationId);
  if (target) {
    const ring = hintRing(map, target);
    ctx.strokeStyle = '#c0362d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(ring.x,ring.y,ring.rx,ring.ry,0,0,Math.PI*2); ctx.stroke();
  }
  // The arrow target is supplied separately from location visibility by the caller.
  return { ctx, project };
}
export function paintArrow(canvas: HTMLCanvasElement, map: LibreMap, data: Geography, wrong: Session['lastWrong'], targetId?: string, location = false) {
  const prepared = paintFeedback(canvas,map,data,location ? targetId : undefined);
  if (!prepared) return;
  try {
  if (!wrong || !targetId) return;
  const f = data.features.find(f => f.properties.id === targetId); if (!f) return;
  const { ctx } = prepared, arrow = arrowFeedback(map,wrong.point,shapeMetrics(f).anchor);
  if (arrow.length < 2) return;
  const head = Math.min(11, arrow.length * .4), tail = Math.min(3.5, arrow.length * .15);
  ctx.save(); ctx.translate(arrow.start.x,arrow.start.y); ctx.rotate(arrow.angle);
  ctx.beginPath(); ctx.moveTo(tail,0); ctx.lineTo(arrow.length-head*.7,0); ctx.strokeStyle = '#f4e9cd'; ctx.lineWidth = 4; ctx.stroke(); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(arrow.length,0); ctx.lineTo(arrow.length-head,-head*.45); ctx.lineTo(arrow.length-head,head*.45); ctx.closePath(); ctx.fillStyle = arrow.color; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0,0,tail,0,Math.PI*2); ctx.fillStyle = '#f4e9cd'; ctx.fill(); ctx.stroke(); ctx.restore();
  } finally { prepared.ctx.restore(); }
}
