import type { FeatureCollection, LineString } from 'geojson';
import type { MultiPolygon, Polygon } from 'geojson';
type AtlasGeometry = FeatureCollection<Polygon | MultiPolygon, { id: string }>;

const cached = new WeakMap<object, FeatureCollection<LineString,{id:string}>>();

/** Country-owned exterior edges allow correct-answer-only coastal relief.
 * Shared inland edges are excluded before assigning the owner ID. */
export function countryCoastlines(data: AtlasGeometry): FeatureCollection<LineString,{id:string}> {
  const saved = cached.get(data.features[0].geometry); if (saved) return saved;
  const key = (a:number[],b:number[]) => { const x=a.map(n=>n.toFixed(5)).join(','),y=b.map(n=>n.toFixed(5)).join(','); return x<y?`${x}/${y}`:`${y}/${x}`; };
  const counts = new Map<string,number>();
  for (const f of data.features) for (const p of f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates) for(const ring of p) for(let i=1;i<ring.length;i++){const k=key(ring[i-1],ring[i]);counts.set(k,(counts.get(k)??0)+1);}
  const features: FeatureCollection<LineString,{id:string}>['features']=[];
  for (const f of data.features) for (const p of f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates) {
    let run:number[][]=[];
    const flush=()=>{if(run.length>1)features.push({type:'Feature',properties:{id:f.properties.id},geometry:{type:'LineString',coordinates:run}});run=[];};
    for(let i=1;i<p[0].length;i++) {const a=p[0][i-1],b=p[0][i];if(counts.get(key(a,b))!==1){flush();continue;}if(!run.length)run.push(a);run.push(b);if(run.length>=2049){flush();run.push(b);}}
    flush();
  }
  const result = {type:'FeatureCollection' as const,features};
  cached.set(data.features[0].geometry,result);
  return result;
}
