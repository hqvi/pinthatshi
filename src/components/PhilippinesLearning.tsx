import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import type { Area } from '../data/areas';
import { loadPhilippinesGeography, philippinesAreas, modeName } from '../map/philippines-game';
import type { DivisionLevel } from '../map/philippines';
import type { Geography } from '../map/geography';
import { subjectStorage } from '../game/subject-storage';
import { clearLearned, clearRound, readProgress, recordKey } from '../game/storage';
import { clearTypedRound, readVariant, typedCardProgress, type Variant } from '../game/variants';
import { CountryVariants } from './CountryVariants';
import { AreaCard } from './AreaCard';
import { SoundButton } from './SoundButton';
import { playSound } from '../game/sound';

const InteractiveAtlas=lazy(()=>import('./InteractiveAtlas').then(m=>({default:m.InteractiveAtlas})));
const FindCountries=lazy(()=>import('./FindCountries').then(m=>({default:m.FindCountries})));
const TypingCountries=lazy(()=>import('./TypingCountries').then(m=>({default:m.TypingCountries})));
const noSelection=()=>{};
type Step='levels'|'modes'|'scopes'|'play';
function readSetup(){
 const p=new URLSearchParams(window.location.hash.split('?')[1]);
 return {level:(p.get('level')==='provinces'?'provinces':'regions') as DivisionLevel,step:(['modes','scopes','play'].includes(p.get('step')??'')?p.get('step'):'levels') as Step,variant:readVariant(p.get('variant')),scope:p.get('scope')??'all'};
}
export function PhilippinesLearning({onBack,onMenu,externallyPaused}:{onBack:()=>void;onMenu:()=>void;externallyPaused:boolean}){
 const [setup,setSetup]=useState(readSetup),[data,setData]=useState<Geography>(),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0);
 const [phone,setPhone]=useState(()=>matchMedia('(max-width:899px)').matches);
 useEffect(()=>{const sync=()=>setSetup(readSetup());window.addEventListener('hashchange',sync);const q=matchMedia('(max-width:899px)'),resize=()=>setPhone(q.matches);q.addEventListener('change',resize);return()=>{window.removeEventListener('hashchange',sync);q.removeEventListener('change',resize);};},[]);
 useEffect(()=>{let active=true;setData(undefined);setFailed(false);loadPhilippinesGeography(setup.level).then(d=>{if(active)setData(d);}).catch(()=>{if(active)setFailed(true);});return()=>{active=false;};},[setup.level,attempt]);
 const areas=useMemo(()=>data?philippinesAreas(data,setup.level):[],[data,setup.level]);
 const area=areas.find(a=>a.id.endsWith(':'+setup.scope))??areas[0];
 const storage=useMemo(()=>subjectStorage({subject:'philippines'}),[]);
 const navigate=(next:Partial<typeof setup>)=>{const value={...setup,...next};setSetup(value);window.location.hash=`/philippines?level=${value.level}&step=${value.step}&variant=${value.variant}&scope=${value.scope}`;window.scrollTo(0,0);};
 const start=(selected:Area,fresh=false)=>{if(fresh){clearLearned(storage);if(setup.variant==='find')clearRound(selected.id,false,storage);else clearTypedRound(setup.variant,selected.id,false,storage);}playSound('entry');navigate({step:'play',scope:selected.id.split(':').at(-1)!});};
 if(!data||!area)return <section className="quiz-loading"><h1 tabIndex={-1}>Learn Philippine subdivisions</h1><p role="status">{failed?'The Philippines map could not load.':'Unfolding the Philippines…'}</p>{failed?<button className="button" onClick={()=>setAttempt(n=>n+1)}>Try again</button>:null}<button className="text-action" onClick={onBack}>Home</button></section>;
 if(setup.step==='play')return <Suspense fallback={<p className="quiz-loading">Preparing your round…</p>}>{setup.variant==='find'?<FindCountries key={area.id+':find'} area={area} expanded={false} easySelection onExit={()=>navigate({step:'scopes'})} onNext={next=>start(next,true)} scopeList={areas} onHome={onBack} onMenu={onMenu} externallyPaused={externallyPaused}/>:<TypingCountries key={area.id+':'+setup.variant} variant={setup.variant} area={area} expanded={false} onExit={()=>navigate({step:'scopes'})} onNext={next=>start(next,true)} scopeList={areas} onHome={onBack} onMenu={onMenu} externallyPaused={externallyPaused}/>}</Suspense>;
 if(setup.step==='modes')return <CountryVariants geography={data} area={areas[0]} onBack={()=>navigate({step:'levels'})} onChoose={(variant:Variant)=>navigate({variant,step:'scopes'})}/>;
 const progress=readProgress(storage);
 const cardProgress=(a:Area)=>{if(setup.variant!=='find')return typedCardProgress(setup.variant,a.id,false,storage);const round=progress.rounds[recordKey(a.id,false)];return {resume:!!round,found:round?.answers.filter(a=>!a.skipped).map(a=>a.id)??[],total:round?.order.length??a.ids!.length,best:progress.records[recordKey(a.id,false)]?.perfectBestMs??null};};
 return <section className="area-layout variant-layout" aria-labelledby="ph-learn-title">
  {!phone?<div className="map-stage"><Suspense fallback={null}><InteractiveAtlas area={areas[0]} expanded={false} easySelection={false} selection={null} onSelect={noSelection}/></Suspense></div>:null}
  <aside className="area-panel paper"><div className="panel-nav"><button className="back-button" onClick={()=>setup.step==='levels'?onBack():navigate({step:'modes'})}>‹ {setup.step==='levels'?'Home':'Games'}</button><button className="home-control" aria-label="Home" onClick={onBack}>⌂</button><SoundButton/></div>
   <div className="area-scroll"><div className="panel-intro"><h1 id="ph-learn-title" tabIndex={-1}>{setup.step==='levels'?'Learn the Philippines':`Learn ${setup.level==='regions'?'Regions':'Provinces'}`}</h1><p>{setup.step==='levels'?'Choose what you want to learn.':modeName(setup.variant,area)}</p></div>
    {setup.step==='levels'?<div className="variant-choices">{(['regions','provinces'] as const).map((level,index)=><button className="variant-choice" key={level} onClick={()=>navigate({level,step:'modes',scope:'all'})}><span className="variant-number">0{index+1}</span><span><strong>{level==='regions'?'Regions':'Provinces'}</strong><small>{level==='regions'?'Learn the 18 administrative regions.':'Learn the 82 provinces.'}</small></span></button>)}</div>:<section className="continent-section"><h2>Choose a scope</h2><div className="area-grid">{areas.map((a,index)=>{const saved=cardProgress(a);return <div className="scope-card" key={a.id} style={index===0?{gridColumn:'1 / -1'}:undefined}><AreaCard area={a} expanded={false} geography={data} count={a.ids!.length} best={saved.best} bestLabel="Best" resume={saved.resume} wide={index===0} onSelect={chosen=>start(chosen)}/>{saved.resume?<div className="in-play-actions"><button className="button" onClick={()=>start(a,true)}>Start again</button><button className="button button-navy" onClick={()=>start(a)}>Resume</button></div>:null}</div>;})}</div></section>}
    <p className="overview-note">{setup.level==='provinces'?'Philippines only. Independent cities stay neutral in province practice.':'Philippines only. Choose an island group or practise all 18 regions.'}</p>
   </div>
  </aside>
 </section>;
}
