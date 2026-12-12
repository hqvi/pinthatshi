import {lazy,Suspense,useEffect,useMemo,useState} from 'react';
import {allAreas,continents,world,type Area} from '../data/areas';
import type {Geography} from '../map/geography';
import {loadFlagsGeography,flagArea} from '../map/flags-geography';
import {subjectStorage} from '../game/subject-storage';
import {readProgress,recordKey,clearLearned,clearRound} from '../game/storage';
import {typedCardProgress,clearTypedRound} from '../game/variants';
import {inScope} from '../map/scope';
import {flagAsset} from '../game/flags';
import {AreaCard} from './AreaCard';
import {ScopeSettings} from './ScopeSettings';
import {SoundButton} from './SoundButton';
import {FlagImage} from './FlagImage';
const InteractiveAtlas=lazy(()=>import('./InteractiveAtlas').then(m=>({default:m.InteractiveAtlas})));
const FindCountries=lazy(()=>import('./FindCountries').then(m=>({default:m.FindCountries})));
const TypingCountries=lazy(()=>import('./TypingCountries').then(m=>({default:m.TypingCountries})));
const modes=[{id:'map',name:'Map the Flag',description:'See the flag. Pin its place on the map.',sample:'JPN'},{id:'name',name:'Name the Flag',description:'One flag at a time. Type the country or territory.',sample:'BRA'},{id:'match',name:'Match the Flag',description:'Read the place name. Choose its flag.',sample:'PHL'}] as const;
type Mode=typeof modes[number]['id'];
function readSetup(){const p=new URLSearchParams(location.hash.split('?')[1]);return {mode:(modes.find(m=>m.id===p.get('mode'))?.id??'map') as Mode,step:['scopes','play'].includes(p.get('step')??'')?p.get('step')!:'modes',scope:p.get('scope')??'world',expanded:p.get('coverage')==='areas'};}
const ignore=()=>{};
export function FlagsLearning({onBack,onMenu,externallyPaused}:{onBack:()=>void;onMenu:()=>void;externallyPaused:boolean}){
 const [setup,setSetup]=useState(readSetup),[data,setData]=useState<Geography>(),[failed,setFailed]=useState(false),[attempt,setAttempt]=useState(0);
 const [phone,setPhone]=useState(()=>matchMedia('(max-width:899px)').matches);
 useEffect(()=>{const sync=()=>setSetup(readSetup()),q=matchMedia('(max-width:899px)'),resize=()=>setPhone(q.matches);addEventListener('hashchange',sync);q.addEventListener('change',resize);return()=>{removeEventListener('hashchange',sync);q.removeEventListener('change',resize);};},[]);
 useEffect(()=>{let active=true;setFailed(false);setData(undefined);loadFlagsGeography(setup.expanded).then(d=>{if(active)setData(d);}).catch(()=>{if(active)setFailed(true);});return()=>{active=false;};},[setup.expanded,attempt]);
 const areas=useMemo(()=>data?allAreas.map(a=>flagArea(a,data,setup.mode,setup.expanded)):[],[data,setup.mode,setup.expanded]);
 const area=areas.find(a=>a.id.endsWith(':'+setup.scope))??areas.find(a=>a.level==='world');
 const storage=useMemo(()=>subjectStorage({subject:'flags'}),[]);
 const navigate=(next:Partial<typeof setup>)=>{const s={...setup,...next};setSetup(s);location.hash=`/flags?mode=${s.mode}&step=${s.step}&scope=${s.scope}&coverage=${s.expanded?'areas':'countries'}`;};
 useEffect(()=>{document.querySelector<HTMLElement>('.screen-flags h1[tabindex]')?.focus({preventScroll:true});document.querySelector('.screen-flags .area-scroll')?.scrollTo(0,0);},[setup.step,!!data]);
 const start=(a:Area,fresh=false)=>{if(fresh){clearLearned(storage);if(setup.mode==='name')clearTypedRound('highlight',a.id,setup.expanded,storage);else clearRound(a.id,setup.expanded,storage);}navigate({step:'play',scope:a.id.split(':').at(-1)!});};
 if(!data||!area)return <section className="quiz-loading"><h1 tabIndex={-1}>Learn Flags</h1><p role="status">{failed?'The Flags atlas could not load.':'Unfolding the flags…'}</p>{failed?<button className="button" onClick={()=>setAttempt(n=>n+1)}>Try again</button>:null}<button className="text-action" onClick={onBack}>Home</button></section>;
 if(setup.step==='play')return <Suspense fallback={<p className="quiz-loading">Preparing your round…</p>}>{setup.mode==='name'?<TypingCountries key={area.id+setup.expanded} area={area} expanded={setup.expanded} variant="highlight" scopeList={areas} onExit={()=>navigate({step:'scopes'})} onNext={a=>start(a,true)} onMenu={onMenu} onHome={onBack} externallyPaused={externallyPaused}/>:<FindCountries key={area.id+setup.expanded} area={area} expanded={setup.expanded} easySelection scopeList={areas} onExit={()=>navigate({step:'scopes'})} onNext={a=>start(a,true)} onMenu={onMenu} onHome={onBack} externallyPaused={externallyPaused}/>}</Suspense>;
 const progress=readProgress(storage);
 const card=(base:Area,wide=false)=>{const a=areas.find(a=>a.id.endsWith(':'+base.id));if(!a||!a.ids?.length)return null;const saved=setup.mode==='name'?typedCardProgress('highlight',a.id,setup.expanded,storage):{resume:!!progress.rounds[recordKey(a.id,setup.expanded)],best:progress.records[recordKey(a.id,setup.expanded)]?.perfectBestMs};return <div className="scope-card" key={a.id} style={wide?{gridColumn:'1 / -1'}:undefined}><AreaCard area={a} wide={wide} count={a.ids.length} best={saved.best} bestLabel="Best" resume={saved.resume} geography={data} expanded={setup.expanded} onSelect={a=>start(a)}/>{saved.resume?<div className="in-play-actions"><button className="button" onClick={()=>start(a,true)}>Start again</button><button className="button button-navy" onClick={()=>start(a)}>Resume</button></div>:null}</div>;};
 const excluded=data.features.filter(f=>inScope(f.properties,world,setup.expanded)&&!flagAsset(f.properties.id));
 return <section className="area-layout variant-layout" aria-labelledby="flags-title">{!phone?<div className="map-stage"><Suspense fallback={null}><InteractiveAtlas background area={area} expanded={setup.expanded} selection={null} onSelect={ignore}/></Suspense></div>:null}<aside className="area-panel paper"><div className="panel-nav"><button className="back-button" onClick={()=>setup.step==='modes'?onBack():navigate({step:'modes'})}>‹ {setup.step==='modes'?'Home':'Games'}</button><button className="home-control" aria-label="Home" onClick={onBack}>⌂</button><SoundButton/></div><div className="area-scroll"><div className="panel-intro"><h1 id="flags-title" tabIndex={-1}>Learn Flags</h1><p>{setup.step==='modes'?'Three ways to learn the world’s flags.':modes.find(m=>m.id===setup.mode)!.name}</p></div>{setup.step==='modes'?<div className="variant-choices">{modes.map((m,index)=><button className="variant-choice" data-cursor-variant="flag" key={m.id} onClick={()=>navigate({mode:m.id,step:'scopes'})}><span className="variant-number">0{index+1}</span><span><strong>{m.name}</strong><small>{m.description}</small></span><span className="variant-preview"><FlagImage id={m.sample} label="Sample flag"/></span></button>)}</div>:<><div className="flag-scope-settings"><ScopeSettings expanded={setup.expanded} onCoverageChange={expanded=>navigate({expanded})}/></div>{continents.map(c=><section className="continent-section" key={c.area.id}><h2>{c.name}</h2><div className="area-grid">{c.regions.map(a=>card(a))}{c.area.id!=='south-america'&&c.area.id!=='oceania'?card(c.area,true):null}</div></section>)}<section className="continent-section"><h2>Everything</h2><div className="area-grid">{card(world,true)}</div></section></>}<p className="overview-note">Shared flags accept any matching unfinished place. {excluded.length?`Unavailable under the chosen flag convention: ${excluded.map(f=>f.properties.name).join(', ')}.`:''}</p></div></aside></section>;
}
