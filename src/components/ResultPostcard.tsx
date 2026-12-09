import { playSound } from '../game/sound';
import { useEffect, useState, useRef, type Ref } from 'react';
import { createPortal } from 'react-dom';
import type { Area } from '../data/areas';
import type { Geography } from '../map/geography';
import { postcardMap } from '../map/result-image';
import { formatTime } from '../game/session';

type Props = { area:Area; geography:Geography; expanded:boolean; found:readonly string[]; total:number; score:number; elapsed:number; best?:number|null; reviewCount:number; hints:number; variant:string; exporting:boolean; titleRef:Ref<HTMLHeadingElement>; image?:string|null; animate?:boolean; onReplay:()=>void; onReview:()=>void; onExport:()=>void; onExit:()=>void; onNext?:()=>void; onView?:()=>void };
/** One print composition for every country mode, independent of the live camera. */
export function ResultPostcard(p:Props) {
  const [displayScore,setDisplayScore]=useState(p.score);
  const heading=useRef<HTMLHeadingElement>(null);
  const [imageFailed,setImageFailed]=useState(false);
  const [generated,setGenerated] = useState<string>();
  useEffect(()=>{let active=true;if(!p.image)void postcardMap(p.geography,p.area,p.expanded,p.found).then(url=>{if(active)setGenerated(url);}).catch(()=>{if(active)setImageFailed(true);});return()=>{active=false;};},[p.image,p.geography,p.area,p.expanded,p.found]);
  const image=p.image||generated, perfect=p.score===p.total&&p.reviewCount===0&&p.hints===0;
  useEffect(()=>{if(image||imageFailed)heading.current?.focus({preventScroll:true});},[!!image,imageFailed]);
  useEffect(()=>{if(!image||p.animate===false)return;playSound('paper');const timer=window.setTimeout(()=>playSound('stamp'),600);return()=>clearTimeout(timer);},[!!image,p.animate]);
  useEffect(()=>{
    if(!image||p.animate===false||matchMedia('(prefers-reduced-motion:reduce)').matches){setDisplayScore(p.score);return;}
    let frame=0;const start=performance.now();setDisplayScore(0);
    const tick=(now:number)=>{const t=Math.min(1,Math.max(0,(now-start-350)/650));setDisplayScore(Math.round(p.score*(1-(1-t)**3)));if(t<1)frame=requestAnimationFrame(tick);};
    frame=requestAnimationFrame(tick);return()=>cancelAnimationFrame(frame);
  },[!!image,p.score,p.animate]);
  return createPortal(<section className={`postcard-stage${p.animate===false||!image?'':' postcard-animate'}${image||imageFailed?' postcard-ready':''}`} role="region" aria-labelledby="postcard-title">
    <div className="print-sheet">
      <i className="registration registration-top" aria-hidden="true"/><i className="registration registration-left" aria-hidden="true"/><i className="registration registration-right" aria-hidden="true"/>
      <div className="postcard-back" aria-hidden="true"><span className="postage-mark">PTS<br/>AIR MAIL</span><span className="address-lines"/></div>
      <article className="result-postcard paper">
        <div className="postcard-mode">{p.variant}</div><p className="greetings">Greetings from</p><h2 id="postcard-title" ref={element=>{heading.current=element;if(typeof p.titleRef==='function')p.titleRef(element);else if(p.titleRef)p.titleRef.current=element;}} tabIndex={-1} style={image?{backgroundImage:`url(${image})`}:undefined}>{p.area.name}</h2>
        <div className="postcard-columns"><div className="postcard-picture">{image?<img src={image} alt={`Completed ${p.area.name} map`}/>:<p>{imageFailed?'Map image unavailable. Your results are saved.':'Preparing your map…'}</p>}<span className={`postcard-stamp${perfect?' stamp-perfect':''}`}>{perfect?'Perfect':p.found.length<p.total?'Finished':'Complete'}</span></div>
          <div className="postcard-details"><p className="postcard-number" aria-label={`${p.score} of ${p.total} first try`}><span aria-hidden="true">{displayScore}<small>/{p.total}</small></span></p><p className="postcard-time">Time <strong>{formatTime(p.elapsed)}</strong>{p.best!=null?<em> Best {formatTime(p.best)}</em>:null}</p><p className="postcard-review">{p.reviewCount?`${p.reviewCount} places to review`:'Every place remembered'} · {p.hints} hints</p>
            <div className="postcard-actions"><button className="button" onClick={p.onReplay}>Play again</button><button className="button postcard-next" onClick={p.onNext??p.onExit}>{p.onNext?'Next map':'Choose map'}</button>{p.reviewCount?<button className="button postcard-review-action" onClick={p.onReview}>Review {p.reviewCount} places</button>:null}<button className="button button-red postcard-save" disabled={p.exporting} onClick={p.onExport}>{p.exporting?'Preparing image…':'Save result image'}</button>{p.onView?<button className="text-action" onClick={p.onView}>View completed map</button>:null}</div>
          </div></div>
      </article><footer className="print-caption"><span className="printer-colors" aria-hidden="true"/>pinthatshi · {p.variant} · {p.area.name} · {new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'}).format(new Date())}</footer>
    </div>
  </section>,document.querySelector('.quiz-map')??document.body);
}
