import {gameCursor,CAPITAL_RESULT_HOLD_MS} from '../game/map-feedback';
import {AnswerEntry} from './AnswerEntry';
import {ScopeProgress} from './ScopeProgress';
import {scopeProgress} from '../game/scope-progress';
import {capitalFor,scoreCapitalPin} from '../game/capitals';
import { RoundOptions } from './RoundOptions';
import { ViewButton } from './ViewButton';
import { PlaceName } from './PlaceName';
import { FlagImage } from './FlagImage';
import { sameFlag, retargetFlag, flagChoices,answerFlagMatch,flagAsset,flagUrl } from '../game/flags';
import { ResultPostcard } from './ResultPostcard';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { InteractiveAtlas, type Selection } from './InteractiveAtlas';
import { allAreas, type Area } from '../data/areas';
import { inScope, type Geography, type Place } from '../map/geography';
import { addTime, answer, postpone, finish, canResume, createSession, formatTime, hint, streak, isMilestone, summarize, targetId, type Session } from '../game/session';
import { clearLearned, readProgress, recordKey, writeSession, savedRound } from '../game/storage';
import { scopeColors } from '../map/palette';
import { saveResultImage } from '../map/result-image';
import { loadAreaGeography } from '../map/learning-geography';
import { subjectStorage } from '../game/subject-storage';
import { modeName, areaPlural } from '../map/philippines-game';
import { playSound } from '../game/sound';
import { CountrySilhouette, StreakBanner } from './QuizFeedback';
import { shapeMetrics } from '../map/geometry';
import { SoundButton } from './SoundButton';
import { RoundControls } from './RoundControls';

export function FindCountries({ externallyPaused = false, onMenu, area, expanded, easySelection, onExit, onNext, onHome: _onHome, scopeList = allAreas }: { onMenu: () => void; externallyPaused?: boolean; onHome: () => void; area: Area; expanded: boolean; easySelection:boolean; onExit: () => void; onNext: (area: Area) => void; scopeList?: readonly Area[] }) {
  const storage = useMemo(() => subjectStorage(area), [area.subject,area.subdivision?.country,area.subdivision?.version]);
  const capitals=area.subject==='capitals',pinCapital=capitals&&area.capitalMode==='pin';
  const flags=area.subject==='flags', matching=flags&&area.flagMode==='match';
  const title = modeName('find',area), plural = areaPlural(area);
  const [data, setData] = useState<Geography | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [displayTarget, setDisplayTarget] = useState<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);
  const inputLocked = useRef(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [mapReady,setReady]=useState(false),[loadedFlags,setLoadedFlags]=useState<ReadonlySet<string>>(()=>new Set());
  const choices=useMemo(()=>matching&&session?.status==='playing'&&data?flagChoices(targetId(session),data.features.map(f=>f.properties.id),session.answers.length):[],[matching,session?.order,session?.answers.length,session?.status,data]);
  const flagLoaded=(id:string)=>{const asset=flagAsset(id);if(asset)setLoadedFlags(previous=>previous.has(asset)?previous:new Set([...previous,asset]));};
  const ready=mapReady&&(!flags||(matching?choices.every(id=>loadedFlags.has(flagAsset(id)!)):!!session&&loadedFlags.has(flagAsset(targetId(session))!)));
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(!document.hidden);
  const [hideClock, setHideClock] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [pinFeedback,setPinFeedback]=useState<{from:[number,number];to:[number,number]}|undefined>();
  const [selection, setSelection] = useState<Selection>(null);
  const [wrongChoices,setWrongChoices]=useState<string[]>([]);
  useEffect(()=>{setWrongChoices([]);},[session?.answers.length,session?.order[session?.answers.length??0]]);
  const [milestone, setMilestone] = useState(0);
  const [fitRequest, setFitRequest] = useState(0);
  const [snapshot, setSnapshot] = useState<string | null>();
  const [preparingCard, setPreparingCard] = useState(false);
  const [showCard, setShowCard] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const prompt = useRef<HTMLHeadingElement>(null);
  const cardTitle = useRef<HTMLHeadingElement>(null);
  const lastTick = useRef(performance.now());
  const current = useRef(session); current.current = session;
  const running = useRef(false);
  const animateCard = useRef(false);

  useEffect(() => {
    let active = true; setFailed(false);
    loadAreaGeography(area,expanded).then(geography => {
      if (!active) return;
      const ids = geography.features.filter(f => inScope(f.properties, area, expanded)).map(f => f.properties.id);
      const progress = readProgress(storage);
      const saved = savedRound(area.id, expanded, storage);
      const resumed = canResume(saved, ids, area.id, expanded);
      const colors = scopeColors(geography, area, expanded);
      setData({ ...geography, features: geography.features.map(f => ({ ...f, properties: { ...f.properties, color: colors.get(f.properties.id) ?? f.properties.color } })) });
      setSession({...resumed ? saved : createSession(ids, area.id, expanded, crypto.randomUUID()),learnedEpoch:readProgress(storage).learnedEpoch??0});
      setBest(progress.records[recordKey(area.id, expanded)]?.perfectBestMs ?? null);
      if (resumed && saved?.status === 'playing') setFeedback('Resumed your saved round. Find the next place.');
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [area, expanded, attempt]);

  useEffect(()=>{if(!transitioning&&session?.status==='playing'&&scopeProgress(session.order,session.answers.map(a=>a.id),session.postponed).finished)setSession(current=>current?finish(current):current);},[session?.order,session?.answers,session?.postponed,transitioning]);
  const activeClock = !!session && session.status === 'playing' && ready && (!pinCapital||!transitioning) && !paused && !externallyPaused && visible;
  useEffect(() => {
    running.current = activeClock; lastTick.current = performance.now();
    if (!activeClock) return;
    const tick = window.setInterval(() => {
      const now = performance.now(), elapsed = now - lastTick.current; lastTick.current = now;
      setSession(previous => previous ? addTime(previous, elapsed) : null);
    }, 1000);
    return () => { clearInterval(tick); running.current = false; };
  }, [activeClock]);
  useEffect(() => {
    const saveOnLeave = () => {
      if (!current.current) return;
      const updated = running.current ? addTime(current.current, performance.now() - lastTick.current) : current.current;
      lastTick.current = performance.now(); current.current = updated; writeSession(updated,storage);
      if (document.hidden) setSession(updated);
    };
    const visibility = () => { saveOnLeave(); setVisible(!document.hidden); };
    document.addEventListener('visibilitychange', visibility); window.addEventListener('pagehide', saveOnLeave);
    return () => { saveOnLeave(); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pagehide', saveOnLeave); };
  }, []);
  useEffect(() => { if (session) { setSaveFailed(!writeSession(session,storage)); if (session.status === 'complete') setBest(readProgress(storage).records[recordKey(area.id, expanded)]?.perfectBestMs ?? null); } }, [session, area.id, expanded]);
  useEffect(() => { if (session) prompt.current?.focus({ preventScroll: true }); }, [!!session]);
  useEffect(() => { if (showCard) cardTitle.current?.focus({ preventScroll: true }); }, [showCard]);

  const requestRestart=()=>restart();
  const places = useMemo(() => new Map(data?.features.map(f => [f.properties.id, f.properties]) ?? []), [data]);
  const answered = useMemo(() => session?.answers.map(a => a.id) ?? [], [session?.answers]);
  const stats = useMemo(()=>session?summarize(session):null,[session?.answers,session?.order,session?.mistakes,session?.hinted,session?.deferred,session?.postponed,session?.status,session?.ended]);
  const reliefIds = useMemo(() => session?.answers.filter(answer => !answer.skipped).map(answer => answer.id) ?? [], [session?.answers]);
  const assisted = useMemo(() => session?.answers.filter(a => a.hinted || a.skipped).map(a => a.id) ?? [], [session?.answers]);
  const target = session ? places.get(displayTarget ?? targetId(session)) : null;
  useEffect(() => {
    if (!session || !transitioning) return;
    const last = session.answers.at(-1);
    const delay = pinCapital?CAPITAL_RESULT_HOLD_MS:matching?1100:last && !last.mistakes && !last.hinted && !last.skipped ? 90 : 260;
    const timer = window.setTimeout(() => { setDisplayTarget(null);setPinFeedback(undefined); inputLocked.current = false; setTransitioning(false); }, delay);
    return () => clearTimeout(timer);
  }, [session?.answers, transitioning]);
  function change(action: (round: Session) => Session) {
    const now = performance.now(), elapsed = running.current ? now - lastTick.current : 0; lastTick.current = now;
    setSession(previous => previous ? action({...addTime(previous, elapsed),learnedEpoch:readProgress(storage).learnedEpoch??0}) : null);
  }
  function choose(place: Place | null, keyboard = false, pin?: [number, number]) {
    if (!session || session.status !== 'playing' || paused || externallyPaused || inputLocked.current || !visible || !ready) return;
    if(pinCapital){
      const id=targetId(session),city=capitalFor(id);if(!pin||!city?.coordinates){setFeedback('Tap the map to pin the city.');return;}
      const scored=scoreCapitalPin(session,pin);if(!scored)return;const {distance,correct,revealed}=scored;
      animateCard.current=!keyboard;playSound(correct?'correct':'wrong',session.answers.length);setMilestone(0);
      if(correct||revealed){setPinFeedback({from:pin,to:city.coordinates as [number,number]});inputLocked.current=true;setDisplayTarget(id);setTransitioning(true);setSelection(null);change(round=>scoreCapitalPin(round,pin)!.round);setFeedback(`${city.name} — ${distance.toFixed(1)} km away. Correct!`);}
      else{change(round=>scoreCapitalPin(round,pin)!.round);setFeedback(`${distance.toFixed(1)} km from the capital. Try within 150 km. ${3-scored.round.mistakes} attempts left.`);}
      return;
    }
    if (!place) { playSound('click'); setFeedback('Choose a place inside this practice area.'); return; }
    if (answered.includes(place.id)) { playSound('click'); setFeedback(`${place.name} is already on your completed map.`); return; }
    if (session.wrongIds?.includes(place.id)) { setFeedback(`That is still ${place.name}. Try another place.`); return; }
    animateCard.current = !keyboard;
    const correct = place.id === targetId(session) || flags && !matching && sameFlag(place.id,targetId(session));
    playSound(correct ? 'correct' : 'wrong', session.answers.length);
    if(matching&&!correct){setWrongChoices(previous=>[...previous,place.id]);change(round=>answerFlagMatch(round,place.id));setMilestone(0);setFeedback('Try another flag.');return;}
    if (correct) { const count = streak(answer(flags&&!matching?retargetFlag(session,place.id):session, place.id)); if (isMilestone(count) && session.answers.length + 1 < session.order.length) setMilestone(count); } else setMilestone(0);
    setFeedback(correct ? `Correct — ${place.name}.` : session.hintStage === 2 || session.mistakes + 1 >= 3 ? `That is ${place.name}. ${target?.name} is circled in red.` : `That is ${place.name}. Follow the arrow toward ${target?.name}.`);
    if (correct) { inputLocked.current = true; setDisplayTarget(targetId(session)); setTransitioning(true); setSelection(null); }
    const shape = data?.features.find(f => f.properties.id === place.id);
    change(round => answer(flags&&!matching?retargetFlag(round,place.id):round, place.id, false, pin ?? (shape ? shapeMetrics(shape).anchor : [place.longitude,place.latitude])));
  }
  const chooseRef = useRef(choose); chooseRef.current = choose;
  const selectCountry = useCallback((place: Place | null, keyboard = false, pin?: [number, number]) => chooseRef.current(place, keyboard, pin), []);
  function revealHint() {
    if (!target || !session || session.hintStage >= 2 || paused || externallyPaused || inputLocked.current || !ready) return;
    playSound('hint');
    if(pinCapital){change(hint);setMilestone(0);setFeedback(session.hintStage===0?`Look in ${target.name}.`:`${target.capital?.name} is marked. This answer is assisted.`);return;}
    change(hint); setMilestone(0);
    setFeedback(flags ? session.hintStage===0 ? matching?'The correct flag is shown above. Choose its matching option.':`It’s in ${target.continent}.` : `It’s ${target.name}. This answer is assisted.` : session.hintStage === 0 ? 'Its shape is beside its name. Press Space again to show its location.' : 'Its location is circled in red. This answer is assisted.');
  }
  function skip() {
    if (!session || paused || externallyPaused || inputLocked.current) return;
    if(session.order.length-session.answers.length===1){change(round=>finish({...round,postponed:[...new Set([...(round.postponed??[]),targetId(round)])]}));return;}
    change(postpone);setSelection(null);setMilestone(0);setDisplayTarget(null);
    setFeedback('Saved for later. This place stays in review.');playSound('click');
  }
  function finishRound() {
    setPinFeedback(undefined);setShowCard(true);change(finish);setSelection(null);setMilestone(0);setPaused(false);setDisplayTarget(null);setTransitioning(false);inputLocked.current=false;
  }
  async function exportResult() {
    if (!data || !session || !stats || exporting) return;
    setExporting(true);
    try { await saveResultImage({ geography: data, area, expanded, found: session.answers.filter(answer => !answer.skipped).map(answer => answer.id), total: session.order.length, elapsed: session.elapsedMs, variant: title, reviewCount: stats.reviewIds.length, score: stats.firstTry, hints: stats.hints }); }
    catch { setFeedback('The image could not save. Your results are still here.'); }
    finally { setExporting(false); }
  }
  function restart(review = false) {
    if (!data || !session || !stats) return;
    const ids = review ? stats.reviewIds : data.features.filter(f => inScope(f.properties, area, expanded)).map(f => f.properties.id);
    if (!ids.length) return;
    if(!review)clearLearned(storage);
    inputLocked.current = false; setDisplayTarget(null); setTransitioning(false);
    setSession({...createSession(ids, area.id, expanded, crypto.randomUUID(), review),learnedEpoch:readProgress(storage).learnedEpoch??0});
    playSound('entry');
    setPinFeedback(undefined);setMilestone(0); setSnapshot(undefined); setPreparingCard(false); setShowCard(false); setSelection(null); setPaused(false); setFitRequest(n => n + 1);
    setFeedback(review ? 'Review the places that needed another look.' : '');
    animateCard.current = false;
    prompt.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || event.altKey || event.ctrlKey || event.metaKey || (event.target instanceof HTMLElement && event.target.closest('button,input,textarea,select,summary,a'))) return;
      if (current.current?.status === 'playing' && current.current.hintStage < 2 && ready && !paused && !externallyPaused && visible) { event.preventDefault(); revealHint(); }
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  });
  useEffect(() => {
    if (session?.status !== 'complete'||transitioning) return;
    setShowCard(true);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setPreparingCard(true), animateCard.current && !reduced ? 650 : 0);
    return () => clearTimeout(timer);
  }, [session?.status,transitioning]);
  useEffect(() => {
    if (!preparingCard || !data || session?.status !== 'complete') return;
    let active=true;
    import('../map/result-image').then(module=>module.postcardMap(data,area,expanded,session.answers.filter(answer=>!answer.skipped).map(answer=>answer.id))).then(image=>{if(active)setSnapshot(image);}).catch(()=>{if(active)setSnapshot(null);});
    return ()=>{active=false;};
  },[preparingCard,data,session?.status,area,expanded]);
  useEffect(() => {
    if (session?.status !== 'complete' || snapshot === undefined || transitioning) return;
    setPreparingCard(false); setShowCard(true);
  }, [session?.status, snapshot,transitioning]);
  const complete = session?.status === 'complete';
  const answerLists = useMemo(()=>session&&stats?(<div className="answer-lists"><h2>Found {stats.found}</h2>{!stats.found ? <p className="empty-found">None yet</p> : null}<ul>{session.answers.filter(a => !a.skipped).sort((a, b) => (places.get(a.id)?.name ?? '').localeCompare(places.get(b.id)?.name ?? '')).map(a => <li key={a.id}><AnswerEntry place={places.get(a.id)} capital={capitals} marker={flags?<img className="place-flag" src={flagUrl(a.id)} alt="" aria-hidden="true" loading="lazy" decoding="async"/>:<i className="place-dot" style={{backgroundColor:places.get(a.id)?.color}}/>} status={session.postponed?.includes(a.id)?'skipped':a.hinted?'hint':a.mistakes?'retry':undefined}/></li>)}</ul>{stats.skipped ? <><h2>Revealed {stats.skipped}</h2><ul>{session.answers.filter(a => a.skipped).map(a => <li key={a.id}><AnswerEntry place={places.get(a.id)} capital={capitals} marker={flags?<img className="place-flag" src={flagUrl(a.id)} alt="" aria-hidden="true" loading="lazy" decoding="async"/>:<i className="place-dot" style={{backgroundColor:places.get(a.id)?.color}}/>}/>
</li>)}</ul></> : null}{!complete ? <><h2>Still to find {session.order.length - answered.length}</h2><ul className="remaining-places">{session.order.slice(answered.length).sort((a, b) => (places.get(a)?.name ?? '').localeCompare(places.get(b)?.name ?? '')).map(id => <li key={id}><AnswerEntry place={places.get(id)} marker={<i className="unfound-dot"/>}/></li>)}</ul></> : null}</div>):null,[session?.answers,session?.order,session?.postponed,stats,places,capitals,flags,complete,answered]);
  if (!session || !data || !stats) return <section className="quiz-loading"><h1 ref={prompt} tabIndex={-1}>{title}</h1><p role="status">{failed ? 'The place list could not be loaded.' : 'Preparing your map…'}</p>{failed ? <button onClick={() => setAttempt(n => n + 1)}>Try again</button> : null}<button className="text-action" onClick={onExit}>Choose another area</button></section>;

  const nextArea = scopeList[(scopeList.findIndex(a => a.id === area.id) + 1) % scopeList.length];
  const disabled = !ready || paused || externallyPaused || transitioning || !visible;
  return <section data-cursor-variant={gameCursor(area.subject,'find',area.capitalMode)} className="quiz-layout" aria-label={`${title} round`} data-round-state={session.status}>
    <div className="quiz-map map-stage">
      <button className="atlas-menu-trigger" aria-label="Open menu" onClick={onMenu}>☰</button>
      <div className="live-quiz-map" inert={showCard || preparingCard || paused || !visible} aria-hidden={showCard || preparingCard || paused || !visible ? true : undefined}>
        <InteractiveAtlas pinFeedback={pinFeedback} area={area} expanded={expanded} easySelection={easySelection} mode="quiz" selection={selection} interaction={matching?'typing':'pin'} onSelect={matching?()=>{}:selectCountry} focusId={matching&&transitioning&&displayTarget?displayTarget:undefined} answered={answered} reliefIds={reliefIds} assisted={assisted} wrong={session.lastWrong} targetId={!complete ? target?.id : undefined} complete={complete} capture={false} hintId={session.hintStage === 2 && !complete ? target?.id : undefined} fitRequest={fitRequest} onReady={setReady} />

      </div>
      {!paused && !showCard ? <StreakBanner count={milestone} animated={animateCard.current} /> : null}
      {!complete && (paused || !visible) ? <div className="pause-screen paper"><h2>Take your time.</h2><p>The round is paused.</p><button className="button" onClick={() => setPaused(false)}>Resume</button></div> : null}
      {complete && preparingCard && !showCard ? <div className="result-surface" role="status">Preparing your postcard…</div> : null}
      {complete && showCard ? <ResultPostcard best={best} area={area} geography={data} expanded={expanded} found={reliefIds} total={session.order.length} score={stats.firstTry} elapsed={session.elapsedMs} reviewCount={stats.reviewIds.length} hints={stats.hints} variant={title} exporting={exporting} titleRef={cardTitle} image={snapshot} animate={animateCard.current} onReplay={requestRestart} onReview={()=>restart(true)} onExport={()=>void exportResult()} onExit={onExit} onNext={()=>onNext(nextArea)} onView={()=>setShowCard(false)}/> : null}
    </div>
    <aside className="quiz-sidebar paper">
      <div className="round-topbar"><button className="round-back" aria-label="Back to areas" onClick={onExit}>‹</button><div className="clock-readout"><span className="eyebrow">{session.review ? 'Review time' : 'Time'}</span><strong>{hideClock ? '—:—' : formatTime(session.elapsedMs)}</strong>{best != null ? <small>best {formatTime(best)}</small> : null}</div><div className="round-progress"><ScopeProgress order={session.order} found={session.answers.filter(a=>!a.skipped).map(a=>a.id)} skipped={[...(session.postponed??[]),...session.answers.filter(a=>a.skipped).map(a=>a.id)]}/><span className="eyebrow">{area.name}</span></div><SoundButton />{!complete?<RoundOptions paused={paused} disabled={externallyPaused||transitioning} onPause={()=>{change(round=>round);setPaused(value=>!value);}} onFinish={finishRound} onRestart={requestRestart}><button onClick={()=>setHideClock(value=>!value)}>{hideClock?'Show timer':'Hide timer'}</button></RoundOptions>:null}</div>
      <div className="question-block" aria-live="polite">{area.subject!=='philippines'&&area.subject!=='subdivisions' ? <div className="prompt-view-toggle"><ViewButton /></div> : null}<span className="eyebrow">{complete ? session.review ? 'Review complete' : session.ended?'Round ended':'Map complete' : `${answered.length + 1} of ${session.order.length}`}</span><h1 ref={prompt} tabIndex={-1}>{complete ? stats.perfect ? 'Perfect map!' : 'A little more learned.' : <>{flags&&!matching?title:matching?<>Choose the flag of <PlaceName place={target}/></>:capitals?<>{pinCapital?'Pin':'Find the country of'} {target?.capital?.name}{data.features.some(f=>f.properties.id!==target?.id&&f.properties.capital?.name===target?.capital?.name)?` (${target?.continent})`:''}</>:<>Find <PlaceName place={target}/></>}</>}</h1>{flags&&(!matching||session.hintStage>0)&&target&&!complete?<FlagImage id={target.id} onReady={()=>flagLoaded(target.id)}/>:null}{session.hintStage > 0 && target && !flags ? <CountrySilhouette feature={data.features.find(f => f.properties.id === target.id)!} /> : null}<small>{area.subject ? plural : expanded ? 'Countries & Areas' : 'Countries'}{session.review ? ' · Review' : ''}</small></div>
      {feedback || complete ? <p className="round-feedback" role="status">{complete ? `${stats.firstTry} first try without help. ${stats.reviewIds.length ? `${stats.reviewIds.length} places worth another look.` : 'Every place found without help.'}` : feedback}</p> : null}
      <div className={`quiz-actions${complete?' completed-actions':''}`}>{matching&&!complete&&target?<div className={`flag-choices${transitioning&&displayTarget?' is-correct-reveal':''}`} role="group" aria-label="Choose a flag">{transitioning&&displayTarget?<div className="button flag-choice is-revealed" aria-live="polite"><FlagImage id={displayTarget} label={places.get(displayTarget)?.name??displayTarget}/><span className="flag-reveal-name">{places.get(displayTarget)?.name}</span></div>:choices.map((id,index)=><button className="button flag-choice" key={id} aria-label={`Flag option ${index+1}`} disabled={disabled||wrongChoices.includes(id)} onClick={()=>choose(places.get(id)??null)}><FlagImage id={id} label={`Flag option ${index+1}`} onReady={()=>flagLoaded(id)}/></button>)}</div>:null}{complete ? <><button className="button" onClick={requestRestart}>Play again</button><button className="button button-navy" onClick={() => onNext(nextArea)}>Next map</button><button className="button button-red" onClick={() => setShowCard(true)}>View postcard</button>{stats.reviewIds.length ? <button className="text-action" onClick={() => restart(true)}>Review {stats.reviewIds.length} places</button> : null}</> : <RoundControls mode={matching?'match':'find'} onHint={revealHint} disabled={disabled || session.hintStage === 2} label={session.hintStage === 0 ? 'Hint' : session.hintStage === 1 ? 'Show it' : 'Shown'} onSecondary={skip} secondaryLabel="Skip" secondaryDisabled={paused||externallyPaused||transitioning}/>}</div>
      {answerLists}
      {saveFailed ? <p className="save-notice" role="status">Progress couldn’t be saved in this browser. You can keep playing.</p> : null}
    </aside>
  </section>;
}
