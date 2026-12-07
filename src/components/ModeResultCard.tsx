import type { Ref } from 'react';
import type { Area } from '../data/areas';
import type { Geography } from '../map/geography';
import type { Variant } from '../game/variants';
import { formatTime } from '../game/session';
import { AtlasMap } from './AtlasMap';
import { CountrySilhouette } from './QuizFeedback';
import notebook from '../../docs/style-guide/sprites/notebook.svg';

type Props={variant:Exclude<Variant,'find'>;area:Area;geography:Geography;expanded:boolean;found:readonly string[];total:number;elapsed:number;reviewCount:number;hints:number;exporting:boolean;titleRef:Ref<HTMLHeadingElement>;onReplay:()=>void;onReview:()=>void;onExport:()=>void;onExit:()=>void};
export function ModeResultCard(p:Props){
 const theme=p.variant==='highlight'?{label:'Field observations',greeting:'Places identified',stamp:'Identified'}:p.variant==='outline'?{label:'Silhouette collection',greeting:'Shapes remembered',stamp:'Recognized'}:{label:'Your memory atlas',greeting:'Recalled from memory',stamp:'Recalled'};
 const samples=p.geography.features.filter(f=>p.found.includes(f.properties.id)).slice(0,3);
 return <article className={`typed-result mode-result result-${p.variant} paper`}>
  <p className="result-mode-label">{theme.label}</p><p className="greetings">{theme.greeting}</p><h1 ref={p.titleRef} tabIndex={-1}>{p.area.name}</h1>
  <div className="result-artifact" aria-hidden="true">{p.variant==='highlight'?<AtlasMap area={p.area} colorful geography={p.geography} expanded={p.expanded} resolvedIds={p.found}/>:p.variant==='outline'?samples.map(f=><CountrySilhouette key={f.properties.id} feature={f}/>):<><img src={notebook} width="64" height="64" alt=""/><ul>{samples.map(f=><li key={f.properties.id}>{f.properties.name}</li>)}</ul></>}</div>
  <span className="mode-result-stamp">{theme.stamp}</span><h2>{p.found.length===p.total?'Map complete!':'Round complete'}</h2><p>{p.found.length} of {p.total} countries · {formatTime(p.elapsed)}</p><p>{p.reviewCount} to review · {p.hints} hints</p>
  <div className="mode-result-actions"><button className="button button-navy" onClick={p.onReplay}>Play again</button>{p.reviewCount?<button className="button" onClick={p.onReview}>Review missed countries</button>:null}<button className="button" disabled={p.exporting} onClick={p.onExport}>{p.exporting?'Preparing image…':'Save result image'}</button><button className="text-action" onClick={p.onExit}>Choose another map</button></div>
 </article>;
}
