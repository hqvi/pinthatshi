import { territoryOwner } from './territory-owner.ts';
import type { Map as LibreMap } from 'maplibre-gl';
import type { Geography } from './geography';
import { prepareCanvas, drawGrid } from './grid-renderer.ts';
import { shapeMetrics } from './geometry.ts';
import { visibleGlobeRadius } from './globe-frame.ts';
import { mercatorY } from './cartography.ts';

type Rect = { x: number; y: number; width: number; height: number };
type Point = { x: number; y: number };
type AnchorIndex = Map<string,Point[]>;
function nearbyAnchors(rect: Rect, anchors: Point[], index?: AnchorIndex) {
  if (!index) return anchors;
  const nearby: Point[] = [];
  for(let x=Math.floor((rect.x-7)/64);x<=Math.floor((rect.x+rect.width+7)/64);x++)
    for(let y=Math.floor((rect.y-7)/64);y<=Math.floor((rect.y+rect.height+7)/64);y++) {
      const cell=index.get(`${x},${y}`);if(cell)nearby.push(...cell);
    }
  return nearby;
}
export type Leader = { start: Point; end: Point };
const edge = (point: Point, rect: Rect): Point => ({ x: Math.max(rect.x,Math.min(rect.x+rect.width,point.x)), y: Math.max(rect.y,Math.min(rect.y+rect.height,point.y)) });
function pointSegmentDistance(p: Point, line: Leader) {
  const dx = line.end.x-line.start.x, dy = line.end.y-line.start.y;
  const t = Math.max(0,Math.min(1,((p.x-line.start.x)*dx+(p.y-line.start.y)*dy)/(dx*dx+dy*dy || 1)));
  return Math.hypot(p.x-line.start.x-t*dx,p.y-line.start.y-t*dy);
}
export function leadersConflict(a: Leader, b: Leader) {
  const cross = (p: Point,q: Point,r: Point) => (q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);
  if (Math.max(a.start.x,a.end.x)+3 < Math.min(b.start.x,b.end.x) || Math.max(b.start.x,b.end.x)+3 < Math.min(a.start.x,a.end.x) || Math.max(a.start.y,a.end.y)+3 < Math.min(b.start.y,b.end.y) || Math.max(b.start.y,b.end.y)+3 < Math.min(a.start.y,a.end.y)) return false;
  if (cross(a.start,a.end,b.start)*cross(a.start,a.end,b.end)<0 && cross(b.start,b.end,a.start)*cross(b.start,b.end,a.end)<0) return true;
  return Math.min(pointSegmentDistance(a.start,b),pointSegmentDistance(a.end,b),pointSegmentDistance(b.start,a),pointSegmentDistance(b.end,a)) < 4;
}
export function leaderTouchesRect(line: Leader, rect: Rect, padding = 3) {
  const left=rect.x-padding,right=rect.x+rect.width+padding,top=rect.y-padding,bottom=rect.y+rect.height+padding;
  let from=0,to=1;
  for (const [start,delta,min,max] of [[line.start.x,line.end.x-line.start.x,left,right],[line.start.y,line.end.y-line.start.y,top,bottom]]) {
    if (Math.abs(delta)<1e-9) { if(start<min || start>max)return false; }
    else { const a=(min-start)/delta,b=(max-start)/delta;from=Math.max(from,Math.min(a,b));to=Math.min(to,Math.max(a,b));if(from>to)return false; }
  }
  return true;
}
/** Reserve land without treating its whole bounding box as occupied water. */
export function labelOverlapsLand(rect: Rect, ring: readonly Point[]) {
  if (ring.some(p => p.x >= rect.x && p.x <= rect.x + rect.width && p.y >= rect.y && p.y <= rect.y + rect.height)) return true;
  if (ring.some((p,i) => leaderTouchesRect({ start:p, end:ring[(i+1)%ring.length] },rect,3))) return true;
  const corners = [[rect.x,rect.y],[rect.x+rect.width,rect.y],[rect.x+rect.width,rect.y+rect.height],[rect.x,rect.y+rect.height]];
  return corners.some(([x,y]) => {
    let inside = false;
    for (let i=0,j=ring.length-1;i<ring.length;j=i++) {
      const a=ring[i], b=ring[j];
      if ((a.y>y)!==(b.y>y) && x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x) inside=!inside;
    }
    return inside;
  });
}
export function findLabelRect(x: number, y: number, width: number, height: number, viewportWidth: number, viewportHeight: number, occupied: Rect[], preferOffset = false, leaders: Leader[] = [], anchors: Point[] = [], anchorIndex?: AnchorIndex, preferred?: Point, blocked: (rect:Rect)=>boolean = ()=>false): Rect | null {
  if (x < 0 || y < 0 || x > viewportWidth || y > viewportHeight) return null;
  const near = preferOffset ? [[-width/2-20,0],[width/2+20,0],[-width/2-20,-28],[width/2+20,28],[0,-30],[0,30]] : [[0,0]];
  for (const [dx, dy] of [...(preferred?[[preferred.x,preferred.y]]:[]), ...near, ...[28,52,80,112,150].flatMap(d => Array.from({length:12},(_,i)=>[Math.cos((i-3)*Math.PI/6)*d,Math.sin((i-3)*Math.PI/6)*d]))]) {
    const candidate = { x: x + dx - width / 2, y: y + dy - height / 2, width, height };
    if (candidate.x < 32 || candidate.y < 20 || candidate.x + width > viewportWidth - 15 || candidate.y + height > viewportHeight - 28) continue;
    if (occupied.some(r => candidate.x < r.x + r.width + 5 && candidate.x + width + 5 > r.x && candidate.y < r.y + r.height + 5 && candidate.y + height + 5 > r.y)) continue;
    // Reserve both directions: new labels cannot cover old lines, and new
    // lines cannot pass through old labels or cross an existing connection.
    if (blocked(candidate) || leaders.some(line => leaderTouchesRect(line,candidate))) continue;
    if (nearbyAnchors(candidate,anchors,anchorIndex).some(p => (p.x !== x || p.y !== y) && p.x > candidate.x-7 && p.x < candidate.x+width+7 && p.y > candidate.y-7 && p.y < candidate.y+height+7)) continue;
    const leader = { start: { x,y }, end: edge({ x,y },candidate) };
    const lineBounds={x:Math.min(x,leader.end.x),y:Math.min(y,leader.end.y),width:Math.abs(x-leader.end.x),height:Math.abs(y-leader.end.y)};
    if (Math.hypot(leader.end.x-x,leader.end.y-y)>5 && (occupied.some(r => leaderTouchesRect(leader,r)) || leaders.some(line => leadersConflict(leader,line)) || nearbyAnchors(lineBounds,anchors,anchorIndex).some(p => (p.x !== x || p.y !== y) && pointSegmentDistance(p,leader)<6))) continue;
    return candidate;
  }
  return null;
}

export type LabelInput = Point & { id: string; width: number; height: number; offset: boolean };
export function layoutLabels(inputs: LabelInput[], viewportWidth: number, viewportHeight: number, obstacles: Rect[] = [], previous: ReadonlyMap<string,Point> = new Map(), protectedAnchors: Point[] = [], blocked: (rect:Rect)=>boolean = ()=>false) {
  const occupied = [...obstacles], leaders: Leader[] = [];
  const placements: { id: string; rect: Rect; leader?: Leader }[] = [];
  // Geographic order keeps nearby island connections in the same order.
  const visible = inputs.filter(p => p.x>=0 && p.x<=viewportWidth && p.y>=0 && p.y<=viewportHeight).sort((a,b) => Number(previous.has(b.id))-Number(previous.has(a.id)) || a.y-b.y || a.x-b.x || a.id.localeCompare(b.id));
  const anchorIndex: AnchorIndex = new Map();
  for(const point of [...visible,...protectedAnchors]){const key=`${Math.floor(point.x/64)},${Math.floor(point.y/64)}`;const cell=anchorIndex.get(key);if(cell)cell.push(point);else anchorIndex.set(key,[point]);}
  for (const input of visible) {
    const rect = findLabelRect(input.x,input.y,input.width,input.height,viewportWidth,viewportHeight,occupied,input.offset,leaders,[...visible,...protectedAnchors],anchorIndex,previous.get(input.id),blocked);
    if (!rect) continue;
    const line = { start: { x:input.x,y:input.y }, end: edge(input,rect) };
    const leader = Math.hypot(line.start.x-line.end.x,line.start.y-line.end.y)>5 ? line : undefined;
    occupied.push(rect); if (leader) leaders.push(leader);
    placements.push({ id:input.id, rect, leader });
  }
  return placements;
}

const labelPositions = new WeakMap<HTMLCanvasElement,Map<string,Point>>();
const paths = new WeakMap<object, { ids: string; path: Path2D }>();
const widths = new Map<string, number>();
if (typeof document !== 'undefined') void document.fonts.ready.then(() => widths.clear());
function resolvedPath(data: Geography, ids: readonly string[]) {
  const key = data.features[0].geometry, joined = ids.join(',');
  const cached = paths.get(key); if (cached?.ids === joined) return cached.path;
  const path = new Path2D(), wanted = new Set(ids);
  for (const f of data.features) if (wanted.has(f.properties.id)) {
    const polygons = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
    for (const polygon of polygons) for (const ring of polygon) {
      ring.forEach(([x,y], i) => { const px = (x + 180) / 360, py = mercatorY(y); if (i) path.lineTo(px,py); else path.moveTo(px,py); }); path.closePath();
    }
  }
  paths.set(key, { ids: joined, path }); return path;
}

export function paintResolved(canvas: HTMLCanvasElement, map: LibreMap, data: Geography, ids: readonly string[], complete: boolean, exclusions: Rect[] = [], highlightedId?: string, unresolvedIds: readonly string[] = []) {
  const width = map.getContainer().clientWidth, height = map.getContainer().clientHeight;
  const ctx = prepareCanvas(canvas, width, height);
  if (!ctx || !width || !height) return;
  if(highlightedId){
    const feature=data.features.find(f=>f.properties.id===highlightedId);
    if(feature){const path=new Path2D();const center=map.getCenter().lng;
      for(const polygon of feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates)for(const ring of polygon){
        ring.forEach(([lng,lat],i)=>{const p=map.project([lng+Math.round((center-lng)/360)*360,lat]);if(i)path.lineTo(p.x,p.y);else path.moveTo(p.x,p.y);});path.closePath();
      }
      ctx.save();ctx.clip(path,'evenodd');ctx.lineJoin='round';
      for(const [width,color] of [[18,'#b5d4a1'],[10,'#65aa78'],[3,'#287650']] as const){ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke(path);}
      ctx.restore();
    }
  }
  if (complete && map.getProjection().type === 'mercator') {
    const path = resolvedPath(data, ids), scale = 512 * 2 ** map.getZoom(), center = map.getCenter();
    const left = (center.lng + 180) / 360 - width / scale / 2, top = mercatorY(center.lat) - height / scale / 2;
    for (const erase of [false, true]) {
      ctx.save(); if (erase) ctx.globalCompositeOperation = 'destination-out'; else { ctx.translate(width < 700 ? 5 : 7, width < 700 ? 5 : 7); ctx.fillStyle = '#c0362d'; ctx.globalAlpha = .82; }
      for (let copy = Math.floor(left) - 1; copy <= Math.ceil(left + width / scale) + 1; copy++) {
        ctx.save(); ctx.translate((copy - left) * scale, -top * scale); ctx.scale(scale,scale); ctx.fill(path,'evenodd');
        if (erase) { ctx.lineWidth = 1.4 / scale; ctx.stroke(path); } ctx.restore();
      }
      ctx.restore();
    }
  }
  const globeRadius = map.getProjection().type !== 'mercator' ? visibleGlobeRadius(map) : 0;
  ctx.save();
  if (globeRadius) { ctx.beginPath(); ctx.arc(width / 2, height / 2, globeRadius, 0, Math.PI * 2); ctx.clip(); }
  const occupied: Rect[] = [ { x: 0, y: height - 175, width: 100, height: 175 }, { x: width - 80, y: height - 90, width: 80, height: 90 }, ...exclusions];
  ctx.font = '20px VT323, monospace'; ctx.textBaseline = 'alphabetic';
  const labels: LabelInput[] = [], places = new Map(data.features.map(f => [f.properties.id,f]));
  for (const id of ids) {
    const feature = places.get(id);
    if (!feature) continue;
    const place = feature.properties, anchor = shapeMetrics(feature).anchor;
    const longitude = anchor[0] + Math.round((map.getCenter().lng - anchor[0]) / 360) * 360;
    const point = map.project([longitude, anchor[1]]);
    const visible = map.unproject(point);
    if (Math.abs(visible.lat - anchor[1]) > .1 || Math.abs(((visible.lng - longitude + 540) % 360) - 180) > .1) continue;
    if (globeRadius && Math.hypot(point.x - width / 2, point.y - height / 2) > globeRadius - 20) continue;
    const measured = widths.get(place.name) ?? ctx.measureText(place.name).width; widths.set(place.name, measured);
    ctx.save();ctx.font='18px Yellowtail,cursive';const ownerWidth=territoryOwner(place)?ctx.measureText(territoryOwner(place)).width+10:0;ctx.restore();
    labels.push({id,x:point.x,y:point.y,width:Math.ceil(measured)+28+ownerWidth,height:28,offset:shapeMetrics(feature).size*2**map.getZoom()<24});
  }
  if(!labels.length){labelPositions.delete(canvas);ctx.restore();return;}
  const protectedAnchors = unresolvedIds.flatMap(id=>{const f=places.get(id);if(!f)return [];const a=shapeMetrics(f).anchor;const lng=a[0]+Math.round((map.getCenter().lng-a[0])/360)*360;const p=map.project([lng,a[1]]);const back=map.unproject(p);return Math.abs(back.lat-a[1])<.1?[{x:p.x,y:p.y}]:[];});
  // Screen-space outlines reserve unanswered land, including long narrow islands.
  const center=map.getCenter().lng;
  const protectedRings=unresolvedIds.flatMap(id=>{
    const feature=places.get(id);if(!feature)return [];
    const metrics=shapeMetrics(feature), middle=(metrics.bounds[0]+metrics.bounds[2])/2;
    if(globeRadius){const p=map.project(metrics.anchor),back=map.unproject(p);if(Math.abs(back.lat-metrics.anchor[1])>.1||Math.abs(((back.lng-metrics.anchor[0]+540)%360)-180)>.1)return [];}
    const offset=Math.round((center-middle)/360)*360;
    const polygons=feature.geometry.type==='Polygon'?[feature.geometry.coordinates]:feature.geometry.coordinates;
    return polygons.map(polygon=>polygon[0]
      .filter((_,i,ring)=>i%Math.max(1,Math.floor(ring.length/80))===0)
      .map(([lng,lat])=>map.project([lng+Math.round((middle-lng)/360)*360+offset,lat])));
  }).map(points=>({points,left:Math.min(...points.map(p=>p.x)),right:Math.max(...points.map(p=>p.x)),top:Math.min(...points.map(p=>p.y)),bottom:Math.max(...points.map(p=>p.y))}))
    .filter(ring=>ring.right>=0&&ring.left<=width&&ring.bottom>=0&&ring.top<=height);
  const blocked=(rect:Rect)=>protectedRings.some(({points,left,right,top,bottom})=>
    rect.x<=right+3&&rect.x+rect.width>=left-3&&rect.y<=bottom+3&&rect.y+rect.height>=top-3&&labelOverlapsLand(rect,points));
  const previous=labelPositions.get(canvas)??new Map<string,Point>();
  if(!ids.length)previous.clear();
  const placements = layoutLabels(labels,width,height,occupied,previous,protectedAnchors,blocked);
  for(const placement of placements){const anchor=labels.find(p=>p.id===placement.id)!;previous.set(placement.id,{x:placement.rect.x+placement.rect.width/2-anchor.x,y:placement.rect.y+placement.rect.height/2-anchor.y});}
  labelPositions.set(canvas,previous);
  // Paint every connector beneath every plaque, rather than interleaving them.
  for (const {leader} of placements) if (leader) {
      ctx.beginPath(); ctx.moveTo(leader.start.x,leader.start.y); ctx.lineTo(leader.end.x,leader.end.y);
      ctx.strokeStyle = '#f4e9cd'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(leader.start.x,leader.start.y,2.5,0,Math.PI*2); ctx.fillStyle = '#2b2118'; ctx.fill(); ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 1; ctx.stroke();
  }
  for (const {id,rect} of placements) {
    if (globeRadius && [[rect.x,rect.y],[rect.x+rect.width,rect.y],[rect.x,rect.y+rect.height],[rect.x+rect.width,rect.y+rect.height]].some(([x,y]) => Math.hypot(x-width/2,y-height/2)>globeRadius-2)) continue;
    rect.x = Math.round(rect.x); rect.y = Math.round(rect.y);
    const place = places.get(id)!.properties;
    ctx.fillStyle = '#f4e9cd'; ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
    ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 1; ctx.strokeRect(rect.x + .5, rect.y + .5, rect.width, rect.height);
    ctx.fillStyle = place.color; ctx.beginPath(); ctx.arc(rect.x + 10, rect.y + 14, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2b2118'; ctx.fillText(place.name, rect.x + 20, rect.y + 20);
    const owner=territoryOwner(place);if(owner){const nameWidth=ctx.measureText(place.name).width;ctx.save();ctx.font='18px Yellowtail,cursive';ctx.fillStyle='#6a583f';ctx.fillText(owner,rect.x+26+nameWidth,rect.y+20);ctx.restore();}
  }
  ctx.restore();
}

export function captureMap(map: LibreMap, overlay: HTMLCanvasElement, grid?: HTMLCanvasElement | null): string {
  const width = map.getContainer().clientWidth, height = map.getContainer().clientHeight;
  const output = document.createElement('canvas');
  const ratio = Math.min(devicePixelRatio || 1, 2);
  output.width = Math.round(width * ratio); output.height = Math.round(height * ratio);
  const ctx = output.getContext('2d');
  if (!ctx) throw new Error('Map capture unavailable');
  ctx.scale(ratio, ratio); ctx.drawImage(map.getCanvas(), 0, 0, width, height);
  if (grid) ctx.drawImage(grid, 0, 0, width, height); else drawGrid(ctx, map);
  ctx.drawImage(overlay, 0, 0, width, height);
  ctx.font = '12px VT323, monospace'; ctx.textAlign = 'right'; ctx.fillText('Natural Earth · pinthatshi', width - 8, height - 25);
  return output.toDataURL('image/png');
}
