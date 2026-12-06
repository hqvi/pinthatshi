import { geoGraticule, geoMercator, geoPath } from 'd3-geo';
import type { Area } from '../data/areas';
import { inScope, type Geography } from './geography';
import { sphericalData } from './spherical';
import { scopeColors } from './palette';
import { formatTime } from '../game/session';

type Result = { geography: Geography; area: Area; expanded: boolean; found: readonly string[]; total: number; elapsed: number; variant: string; reviewCount: number };

/** Export an original, local atlas postcard using only the bundled geometry. */
export async function resultImage(result: Result): Promise<Blob> {
  await document.fonts.ready;
  const canvas = document.createElement('canvas'); canvas.width = 960; canvas.height = 640;
  const ink = canvas.getContext('2d');
  if (!ink) throw new Error('Image export is unavailable');
  ink.fillStyle = '#f4e9cd'; ink.fillRect(0, 0, 960, 640);
  let seed = 197;
  for (let index = 0; index < 5000; index++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; const x = seed % 960;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    ink.fillStyle = '#6a583f12'; ink.fillRect(x, seed % 640, 1, 1);
  }
  ink.strokeStyle = '#2b2118'; ink.lineWidth = 2; ink.strokeRect(12, 12, 936, 616); ink.lineWidth = 1; ink.strokeRect(20, 20, 920, 600);
  ink.fillStyle = '#b8322b'; ink.font = '36px Yellowtail'; ink.fillText('Greetings from', 36, 63);
  ink.fillStyle = '#2b2118'; ink.font = '32px Bungee'; ink.fillText(result.area.name.toUpperCase(), 36, 111, 880);

  const data = sphericalData(result.geography);
  const selected = { ...data, features: data.features.filter(feature => inScope(feature.properties, result.area, result.expanded)) };
  const centerLongitude = result.area.level === 'world' ? 0 : (result.area.bounds[0] + result.area.bounds[2]) / 2;
  const projection = geoMercator().rotate([-centerLongitude, 0]).fitExtent([[40, 155], [650, 565]], selected);
  const path = geoPath(projection, ink), found = new Set(result.found), colors = scopeColors(data, result.area, result.expanded);
  ink.save(); ink.beginPath(); ink.rect(32, 140, 632, 442); ink.clip();
  ink.fillStyle = '#a9c3c9'; ink.fillRect(32, 140, 632, 442);
  ink.beginPath(); path(geoGraticule().step([15, 15])()); ink.strokeStyle = '#50696c55'; ink.lineWidth = .6; ink.stroke();
  for (const feature of data.features) {
    ink.beginPath(); path(feature);
    ink.fillStyle = found.has(feature.properties.id) ? colors.get(feature.properties.id) ?? '#ecdfb9' : '#c6d0c2';
    ink.fill(); ink.strokeStyle = '#3a2c1d'; ink.lineWidth = .65; ink.stroke();
  }
  ink.restore(); ink.strokeStyle = '#2b2118'; ink.lineWidth = 1; ink.strokeRect(32, 140, 632, 442);
  ink.fillStyle = '#2b2118'; ink.font = '64px VT323'; ink.fillText(`${found.size}/${result.total}`, 704, 224);
  ink.font = '23px VT323'; ink.fillText('COUNTRIES FOUND', 704, 253);
  ink.font = '28px Newsreader'; ink.fillText(`Time ${formatTime(result.elapsed)}`, 704, 315);
  ink.font = '23px VT323'; ink.fillText(`${result.reviewCount} to review`, 704, 352);
  ink.fillStyle = '#b8322b'; ink.font = '23px VT323';
  const words = result.variant.split(' '); let line = '', baseline = 425;
  for (const word of words) {
    const next = `${line} ${word}`.trim();
    if (line && ink.measureText(next).width > 210) { ink.fillText(line, 704, baseline); baseline += 27; line = word; } else line = next;
  }
  ink.fillText(line, 704, baseline);
  ink.fillStyle = '#6a583f'; ink.font = '18px VT323'; ink.fillText('pinthatshi · Natural Earth atlas', 36, 608);
  return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image export failed')), 'image/png'));
}

export async function saveResultImage(result: Result) {
  const blob = await resultImage(result), url = URL.createObjectURL(blob);
  const link = document.createElement('a'); link.href = url; link.download = `pinthatshi-${result.area.id}.png`; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
