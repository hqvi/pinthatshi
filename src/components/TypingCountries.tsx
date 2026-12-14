import {gameCursor} from '../game/map-feedback';
import {AnswerEntry} from './AnswerEntry';
import {ScopeProgress} from './ScopeProgress';
import {scopeProgress} from '../game/scope-progress';
import {capitalAnswer,acceptsCapitalAnswer} from '../game/capitals';
import { FlagImage } from './FlagImage';
import { sameFlag,flagAsset,flagUrl } from '../game/flags';
import { RoundOptions } from './RoundOptions';
import { ViewButton } from './ViewButton';
import { RoundControls } from './RoundControls';
import { useEffect, useMemo, useRef, useState } from 'react';
import { allAreas, type Area } from '../data/areas';
import { AtlasMap } from './AtlasMap';
import { inScope, type Geography } from '../map/geography';
import { saveResultImage } from '../map/result-image';
import { acceptsAnswer, hasLongerAnswer } from '../game/aliases';
import { answerStreak, TYPED_CONFIRMATION_MS } from '../game/answer-feedback';
import { formatTime, isMilestone } from '../game/session';
import { typedRoundKey, readTypedBest, type Variant } from '../game/variants';
import { loadAreaGeography } from '../map/learning-geography';
import { subjectStorage } from '../game/subject-storage';
import { modeName, areaNoun, areaPlural } from '../map/philippines-game';
import { playSound } from '../game/sound';
import { freshRound, readRound, postponeTyped, finishTyped, cleanTyped, type Round } from '../game/typing-round';
import { clearLearned, writeLearned } from '../game/storage';
import { InteractiveAtlas } from './InteractiveAtlas';
import { CountrySilhouette, StreakBanner } from './QuizFeedback';
import { ModeResultCard } from './ModeResultCard';
import { SoundButton } from './SoundButton';


const ignoreSelection = () => {};
export function TypingCountries({ externallyPaused = false, onMenu, area, expanded, variant, onExit, onNext, onHome: _onHome, scopeList = allAreas }: { onMenu: () => void; externallyPaused?: boolean; onHome: () => void; area: Area; expanded: boolean; variant: Exclude<Variant, 'find'>; onExit: () => void; onNext:(area:Area)=>void; scopeList?:readonly Area[] }) {
  const storage = useMemo(() => subjectStorage(area), [area.subject,area.subdivision?.country,area.subdivision?.version]);
  const flags=area.subject==='flags',capitals=area.subject==='capitals';
  const [viewport, setViewport] = useState(() => ({ width: window.innerWidth, height: window.visualViewport?.height ?? window.innerHeight, top: window.visualViewport?.offsetTop ?? 0 }));
  const flagOnly=flags&&viewport.width<900;
  const noun = areaNoun(area), plural = areaPlural(area);
  const [data, setData] = useState<Geography>();
  const [round, setRound] = useState<Round>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [lastNamedId,setLastNamedId] = useState<string>();
  const [fitRequest,setFitRequest] = useState(0);
  const [confirmedId,setConfirmedId] = useState<string>();
  const confirming = useRef(false);
  const [answer, setAnswer] = useState('');
  const [inputIssue,setInputIssue]=useState(false);
  function rejectAnswer(message:string){setFeedback(message);setInputIssue(true);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)input.current?.animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:220,easing:'ease-out'});}
  const [hintDepth, setHintDepth] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [paused, setPaused] = useState(false);
  const [mapReady,setReady]=useState(variant==='outline'),[loadedFlags,setLoadedFlags]=useState<ReadonlySet<string>>(()=>new Set());
  const pendingFlag=round?.order.find(id=>!round.found.includes(id));
  const flagLoaded=(id:string)=>{const asset=flagAsset(id);if(asset)setLoadedFlags(previous=>previous.has(asset)?previous:new Set([...previous,asset]));};
  const ready=(flagOnly||mapReady)&&(!flags||!!pendingFlag&&loadedFlags.has(flagAsset(pendingFlag)!));
  const [best, setBest] = useState<number | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [showCard,setShowCard]=useState(true);
  const [exporting, setExporting] = useState(false);
  const [typing, setTyping] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const lastTick = useRef(performance.now());
  const key = typedRoundKey(variant, area.id, expanded);
  const finished = !!round && (round.ended === true || round.found.length === round.order.length);
  useEffect(()=>{if(round&&!round.ended&&round.found.length<round.order.length&&scopeProgress(round.order,round.found,round.postponed).finished){setRound(current=>current?finishTyped(current):current);setShowCard(true);}},[round?.order,round?.found,round?.postponed]);
  const complete = finished && !confirmedId;
  const targetId = confirmedId ?? round?.order.find(id => !round.found.includes(id));
  const target = data?.features.find(feature => feature.properties.id === targetId);
  const title = modeName(variant,area);

  useEffect(() => {
    const resize = () => setViewport({ width: window.innerWidth, height: window.visualViewport?.height ?? window.innerHeight, top: window.visualViewport?.offsetTop ?? 0 });
    window.addEventListener('resize', resize); window.visualViewport?.addEventListener('resize', resize); window.visualViewport?.addEventListener('scroll', resize);
    return () => { window.removeEventListener('resize', resize); window.visualViewport?.removeEventListener('resize', resize); window.visualViewport?.removeEventListener('scroll', resize); };
  }, []);

  useEffect(() => {
    let active = true;
    setFailed(false);
    loadAreaGeography(area,expanded).then(geography => {
      if (!active) return;
      const ids = geography.features.filter(feature => inScope(feature.properties, area, expanded)).map(feature => feature.properties.id);
      setData(geography); setRound(readRound(key, ids, storage));
      setBest(readTypedBest(key,storage));
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [area, expanded, key, attempt]);

  useEffect(() => {
    if (!round || complete || confirmedId || paused || externallyPaused || !ready) return;
    lastTick.current = performance.now();
    const tick = () => { const now = performance.now(); const elapsed = now - lastTick.current; lastTick.current = now; if (!document.hidden) setRound(current => current ? { ...current, elapsed: current.elapsed + elapsed } : current); };
    const visible = () => { lastTick.current = performance.now(); };
    const timer = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', visible);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', visible); };
  }, [!!round, complete, confirmedId, paused, externallyPaused, ready]);

  useEffect(() => {
    if (!round) return;
    try {
      if (round.review) {
        if (finished) storage.removeItem(`${key}.active-review`);
        else storage.setItem(`${key}.active-review`, JSON.stringify(round));
        setSaveFailed(false); return;
      }
      storage.setItem(key, JSON.stringify(round));
      if (finished) storage.setItem(`${key}.review`, JSON.stringify(round.missed));
      if (finished && cleanTyped(round)) {
        const previous = readTypedBest(key,storage) ?? Infinity;
        const time = Math.min(previous, round.elapsed);
        storage.setItem(`${key}.clean-best.v1`, String(time)); setBest(time);
        storage.setItem(`${key}.review`, JSON.stringify(round.missed));
      }
      setSaveFailed(false);
    } catch { setSaveFailed(true); }
  }, [round, finished, key]);

  useEffect(() => {
    if (!complete) return;
    resultTitle.current?.focus({ preventScroll: true });
  }, [complete]);

  useEffect(() => { if (targetId) { setHintDepth(round?.hintDepths?.[targetId]??0); setAnswer(''); if(window.innerWidth>=900)input.current?.focus({ preventScroll: true }); } }, [targetId, ready]);
  function submit(text: string, explicit = false) {
    if (!round || !data || complete || confirming.current || paused || externallyPaused || !ready) return;
    const capitalMatches=capitals?data.features.filter(feature=>acceptsCapitalAnswer(feature.properties.id,text)):[];
    const match = capitals?capitalMatches.find(f=>f.properties.id===targetId)||capitalMatches.find(f=>round.order.includes(f.properties.id)&&!round.found.includes(f.properties.id))||capitalMatches[0]:data.features.find(feature => acceptsAnswer(feature.properties, text));
    if (match && !round.order.includes(match.properties.id)) {
      if (explicit) rejectAnswer(`${match.properties.name} is outside this scope.`);
      return;
    }
    if(match&&round.found.includes(match.properties.id)){if(explicit)rejectAnswer(`Already found. Try another ${noun}.`);return;}
    if (match && (variant === 'all' || match.properties.id === targetId || flags && !!targetId && sameFlag(match.properties.id,targetId))) {
      const id = match.properties.id;
      if (round.found.includes(id)) { if (explicit) setFeedback(`Already found. Try another ${noun}.`); return; }
      if (!explicit && variant === 'all' && data.features.some(feature => feature.properties.id !== id && round.order.includes(feature.properties.id) && !round.found.includes(feature.properties.id) && hasLongerAnswer(capitals?capitalAnswer(feature.properties.id):feature.properties, text))) return;
      const now = performance.now(), elapsed = now - lastTick.current;
      lastTick.current = now;
      setRound(current => current ? { ...current, elapsed: current.elapsed + elapsed, found: [...current.found, id], missed:flags&&id!==targetId&&!!targetId&&current.missed.includes(targetId)?[...new Set([...current.missed,id])]:current.missed } : current);
      if(!writeLearned([id],storage))setSaveFailed(true);
      if(variant === 'all'||flags)setLastNamedId(id);
      if(variant !== 'all'){confirming.current=true;setConfirmedId(id);}
      setInputIssue(false); setAnswer(variant === 'all' ? '' : capitals?match.properties.capital!.name:match.properties.name); setFeedback(`${capitals?match.properties.capital!.name:match.properties.name} — correct!`); playSound('correct', round.found.length);
    } else if (explicit && text.trim()) {
      rejectAnswer(match ? 'Try another name.' : 'Name not recognized. Check the spelling.'); playSound(match ? 'wrong' : 'click');
      if (match && variant !== 'all' && targetId) setRound(current => current ? { ...current, missed: [...new Set([...current.missed, targetId])] } : current);
    }
  }
  useEffect(()=>{setInputIssue(false);},[targetId]);
  useEffect(()=>{if(complete)setTyping(false);},[complete]);
  useEffect(()=>{
    if(!answer.trim()||!data||!round||variant==='all'||confirmedId||paused||externallyPaused||!ready)return;
    const match=data.features.find(feature=>capitals?acceptsCapitalAnswer(feature.properties.id,answer):acceptsAnswer(feature.properties,answer));
    if(!match||match.properties.id===targetId||flags&&!!targetId&&sameFlag(match.properties.id,targetId))return;
    const timer=window.setTimeout(()=>{if(!composing.current)rejectAnswer('Try another name.');},600);
    return()=>clearTimeout(timer);
  },[answer,data,targetId,variant,confirmedId,paused,externallyPaused,ready]);
  useEffect(()=>{
    if(!confirmedId || paused || externallyPaused)return;
    const timer=window.setTimeout(()=>{confirming.current=false;setConfirmedId(undefined);setFeedback('');},TYPED_CONFIRMATION_MS);
    return ()=>clearTimeout(timer);
  },[confirmedId,paused,externallyPaused]);
  async function exportResult() {
    if (!round || !data || exporting) return;
    setExporting(true);
    try { await saveResultImage({ geography: data, area, expanded, found: round.found, total: round.order.length, elapsed: round.elapsed, variant: title, reviewCount: round.missed.length, score: round.found.filter(id=>!round.missed.includes(id)).length, hints: round.hints }); }
    catch { setFeedback('The image could not save. Your round is still here.'); }
    finally { setExporting(false); }
  }
  function hint() {
    if (!target || !round || complete || paused || externallyPaused || !ready || !!confirmedId || hintDepth >= 2) return;
    setRound(current => current ? { ...current, hints: current.hints + 1, hintDepths:{...current.hintDepths,[target.properties.id]:hintDepth+1}, missed: [...new Set([...current.missed, target.properties.id])] } : current);
    setHintDepth(value => value + 1);
    setFeedback(hintDepth === 1 ? `It’s ${capitals?target.properties.capital?.name:target.properties.name}. Type the name to continue.` : `Starts with “${(capitals?target.properties.capital!.name:target.properties.name).slice(0,3)}…”`);
    playSound('hint'); if(window.innerWidth>=900)input.current?.focus({preventScroll:true});
  }
  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || event.target instanceof HTMLElement && event.target.closest('textarea,button,[contenteditable]') || event.target instanceof HTMLInputElement && !!event.target.value) return;
      event.preventDefault(); hint();
    };
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  });
  const requestRestart=()=>restart();
  function finishRound(){setRound(current=>current?finishTyped(current):current);setPaused(false);setShowCard(true);setFeedback(`Round ended. Unfinished ${plural} are ready for review.`);}
  function skip(){if(paused||externallyPaused||confirmedId)return;setRound(current=>current?current.order.length-current.found.length===1?finishTyped({...current,postponed:[...new Set([...(current.postponed??[]),...current.order.filter(id=>!current.found.includes(id))])]}):postponeTyped(current):current);setFeedback(`Saved for later. This ${noun} stays in review.`);setAnswer('');playSound('click');}
  const places = useMemo(()=>new Map(data?.features.map(feature=>[feature.properties.id,feature.properties])??[]),[data]);
  const answerLists = useMemo(()=>round?(<div className="answer-lists"><h2>Found {round.found.length}</h2><ul>{[...round.found].sort((a,b) => places.get(a)!.name.localeCompare(places.get(b)!.name)).map(id => <li key={id}><AnswerEntry place={places.get(id)} capital={capitals} marker={flags?<img className="place-flag" src={flagUrl(id)} alt="" aria-hidden="true" loading="lazy" decoding="async"/>:undefined} status={round.postponed?.includes(id)?'skipped':round.hintDepths?.[id]?'hint':undefined}/></li>)}</ul><h2>Still to find {round.order.length - round.found.length}</h2><p>{complete ? round.found.length === round.order.length ? `Every ${noun} found.` : `The remaining ${plural} are ready for review.` : variant === 'all' ? `Recall the remaining ${plural} from memory.` : `Keep going, one ${noun} at a time.`}</p>{complete ? <ul>{round.order.filter(id => !round.found.includes(id)).map(id => <li key={id}><AnswerEntry place={places.get(id)}/></li>)}</ul> : null}</div>):null,[round?.found,round?.order,round?.postponed,round?.hintDepths,places,capitals,flags,complete,noun,plural]);
  if (!round || !data) return <section className="quiz-loading"><h1>{capitals&&variant==='highlight'&&target&&!complete?`Capital of ${target.properties.name}`:viewport.width<900&&variant==='highlight'&&!flags?`Name this ${noun}`:title}</h1><p role="status">{failed ? 'The atlas could not load.' : 'Unfolding your atlas…'}</p>{failed ? <button onClick={() => setAttempt(value => value + 1)}>Retry</button> : null}<button onClick={onExit}>Back to scopes</button></section>;

  const chain = targetId && !confirmedId && round.missed.includes(targetId) ? 0 : answerStreak(round.found.slice(round.streakStart??0),round.missed);
  function restart(review = false) { if(!round||!data)return;if(!review)clearLearned(storage);setShowCard(true); setLastNamedId(undefined);setFitRequest(n=>n+1);confirming.current=false;setConfirmedId(undefined); setRound(freshRound(review ? round.missed : data.features.filter(feature => inScope(feature.properties, area, expanded)).map(feature => feature.properties.id), review)); setFeedback(''); setAnswer(''); setPaused(false);setHintDepth(0); }
  const answerForm = <form className="country-answer paper" onSubmit={event => { event.preventDefault(); if (!composing.current) submit(answer, true); }}>{flags&&!flagOnly&&target?<span className="flag-answer-cue"><FlagImage id={target.properties.id} onReady={()=>flagLoaded(target.properties.id)}/></span>:null}<label htmlFor="country-answer">{capitals&&variant!=='all'&&target?`Capital of ${target.properties.name}`:variant === 'all' ? `Name any ${noun} in this scope` : `Name this ${noun}`}</label><div><input aria-invalid={inputIssue || undefined} aria-describedby={inputIssue ? "answer-issue" : undefined} readOnly={!!confirmedId} className={confirmedId ? 'answer-confirmed' : undefined} ref={input} onFocus={()=>setTyping(true)} onBlur={()=>setTyping(false)} id="country-answer" value={answer} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" disabled={paused || externallyPaused || !ready} onCompositionStart={() => { composing.current = true; }} onCompositionEnd={event => { composing.current = false; submit(event.currentTarget.value); }} onChange={event => { setInputIssue(false); setAnswer(event.target.value); if (!composing.current) submit(event.target.value); }} /><button type="submit" disabled={paused || externallyPaused || !ready || !!confirmedId}>{viewport.width<900?'Lock in':'Enter ↵'}</button></div>{inputIssue?<span id="answer-issue" className="answer-issue">{feedback}</span>:null}</form>;
  return <section data-cursor-variant={gameCursor(area.subject,variant)} className={`quiz-layout typing-layout${flagOnly?' flag-only-round':''}${viewport.width < 900 && viewport.height < 600 ? ' compact-input' : ''}${typing && viewport.width < 900 && !complete ? ' keyboard-active' : ''}`} style={{ '--visible-height': `${viewport.height}px`, '--viewport-top': `${viewport.top}px` } as React.CSSProperties} data-variant={variant} aria-label={`${title} round`} data-round-state={complete ? 'complete' : 'playing'}>
    <div className="quiz-map map-stage">
      <button className="atlas-menu-trigger" aria-label="Open menu" onClick={onMenu}>☰</button>
      <StreakBanner count={!complete && isMilestone(chain) ? chain : 0} />
      {flagOnly ? (!complete&&target?<div className="flag-only-stage"><FlagImage id={target.properties.id} onReady={()=>flagLoaded(target.properties.id)}/></div>:null) : variant === 'outline' ? <div className="outline-stage">{target && !complete ? <CountrySilhouette feature={target} /> : complete ? <AtlasMap area={area} geography={data} expanded={expanded} colorful resolvedIds={round.found}/> : null}</div> : <InteractiveAtlas focusId={variant === 'all'||flags ? lastNamedId : undefined} fitRequest={fitRequest} interaction="typing" area={area} expanded={expanded} selection={null} onSelect={ignoreSelection} easySelection={true} highlightedId={!flags&&variant === 'highlight' ? targetId : undefined} answered={round.found} mode="quiz" capture={false} onReady={setReady} />}
      {complete && showCard ? <ModeResultCard best={best} score={round.found.filter(id=>!round.missed.includes(id)).length} variant={variant} area={area} geography={data} expanded={expanded} found={round.found} total={round.order.length} elapsed={round.elapsed} reviewCount={round.missed.length} hints={round.hints} exporting={exporting} titleRef={resultTitle} onReplay={requestRestart} onReview={()=>restart(true)} onExport={()=>void exportResult()} onExit={onExit} onView={()=>setShowCard(false)} onNext={()=>onNext(scopeList[(scopeList.findIndex(a=>a.id===area.id)+1)%scopeList.length])}/> : null}
      {!complete && viewport.width >= 900 ? answerForm : null}
      {paused ? <div className="pause-screen paper"><h2>The round is paused.</h2><button className="button" onClick={() => setPaused(false)}>Resume</button></div> : null}
    </div>
    <aside className="quiz-sidebar paper"><div className="round-topbar"><button className="round-back" aria-label="Back to areas" onClick={onExit}>‹</button><div className="clock-readout"><span>Time</span><strong>{formatTime(round.elapsed)}</strong>{best != null ? <small>best {formatTime(best)}</small> : null}</div><div className="round-progress"><ScopeProgress order={round.order} found={round.found} skipped={round.postponed}/><span className="eyebrow">{area.name}</span></div><SoundButton />{!complete?<RoundOptions paused={paused} disabled={externallyPaused||!!confirmedId} onPause={()=>setPaused(value=>!value)} onFinish={finishRound} onRestart={requestRestart}/>:null}</div>
      <div className="question-block">{!flagOnly && variant !== 'outline' && area.subject!=='philippines'&&area.subject!=='subdivisions' ? <div className="prompt-view-toggle"><ViewButton /></div> : null}<span className="eyebrow">{area.name} · {round.review ? 'Review' : `${round.found.length} / ${round.order.length}`}</span><h1>{capitals&&variant==='highlight'&&target&&!complete?`Capital of ${target.properties.name}`:viewport.width<900&&variant==='highlight'&&!flags?`Name this ${noun}`:title}</h1>{flags&&!flagOnly&&target&&!complete?<FlagImage id={target.properties.id} onReady={()=>flagLoaded(target.properties.id)}/>:null}<progress value={round.found.length} max={round.order.length} aria-label={`${plural} found`} /><small>{area.subject ? plural : expanded ? 'Countries & territories' : 'Countries only'}</small></div>
      <p className="round-feedback" role="status">{feedback || (capitals ? variant==='all'?'Type capitals in any order.':`Name the capital of ${target?.properties.name??'this country'}.` : flags ? 'Name the country or territory represented by this flag.' : variant === 'all' ? `Type ${plural} in any order.` : variant === 'highlight' ? `Name the ${noun} outlined in green. Zoom out for context.` : `Name the ${noun} from its outline.`)}</p>
      <div className={`quiz-actions${complete?' completed-actions':''}`}>{!complete && feedback ? <p className="mobile-answer-feedback" role="status">{feedback}</p> : null}{!complete && viewport.width < 900 ? answerForm : null}{complete ? <button className="button" onClick={()=>setShowCard(true)}>View postcard</button> : <RoundControls mode={variant} onHint={hint} disabled={paused || externallyPaused || !ready || !!confirmedId || hintDepth >= 2} label={hintDepth === 0 ? 'Hint' : hintDepth === 1 ? 'Show name' : 'Shown'} onSecondary={variant==='all'?finishRound:skip} secondaryLabel={variant==='all'?'Finish':'Skip'} secondaryDisabled={paused||externallyPaused||!!confirmedId}/>}</div>
      {answerLists}
      {saveFailed ? <p role="status">Progress could not save. You can keep playing.</p> : null}
    </aside>
  </section>;
}
