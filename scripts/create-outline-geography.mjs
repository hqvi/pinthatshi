import { readFile, writeFile } from 'node:fs/promises';
import { geoArea } from 'd3-geo';

// Offline build: cached Natural Earth 10m countries/map units plus detailed gbOpen ADM0 files.
const read = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
const roster = await read('../src/assets/places.geojson');
const countries = await read('../.preview/ne_10m_admin_0_countries.geojson');
const units = await read('../.preview/ne_10m_admin_0_map_units.geojson');
const split = new Set(['FRA','NLD','PRT','NOR','NZL','IOA']);
const ids = { FXX:'FRA', PRX:'PRT' };
const source = new Map([...countries.features.filter(f=>!split.has(f.properties.ADM0_A3)), ...units.features.filter(f=>split.has(f.properties.ADM0_A3))].map(f=>{
  const id=split.has(f.properties.ADM0_A3)?f.properties.GU_A3:f.properties.ADM0_A3;
  return [ids[id]??id,f.geometry];
}));
const geometries = {}, provenance = {};
for (const f of roster.features) {
  const area=geoArea(f), km2=Math.min(area,4*Math.PI-area)*6371**2;
  // Preserve the coverage-specific unified Cyprus boundary and the regular atlas geometry.
  if (km2>10000 || f.properties.id==='CYP' || !source.has(f.properties.id)) continue;
  geometries[f.properties.id]=source.get(f.properties.id);
}
for (const id of ['MCO','VAT','SMR','LIE','NRU','BLM','MSR','TKL']) {
  const data=await read(`../.preview/outline-${id}.geojson`);
  if (data.features.length!==1) throw Error(`Expected a single ADM0 boundary for ${id}`);
  geometries[id]=data.features[0].geometry;
  provenance[id]=await read(`../.preview/outline-${id}-metadata.json`);
}
// Six decimals retain sub-metre precision; no line simplification is applied.
const json=JSON.stringify(geometries,(_,v)=>typeof v==='number'?Math.round(v*1e6)/1e6:v)+'\n';
await writeFile(new URL('../src/data/outline-geometries.json',import.meta.url),json);
await writeFile(new URL('../src/data/detailed-outline-ids.json',import.meta.url),JSON.stringify(Object.keys(geometries))+'\n');
await writeFile(new URL('../docs/outline-boundary-sources.json',import.meta.url),JSON.stringify(provenance,null,2)+'\n');
console.log(`${Object.keys(geometries).length} detailed silhouettes, ${Buffer.byteLength(json)} bytes`);
