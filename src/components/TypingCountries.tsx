import { useEffect, useRef, useState } from 'react';
import type { Area } from '../data/areas';
import { loadGeography, inScope, type Geography } from '../map/geography';
import { acceptsAnswer } from '../game/aliases';
import { DATASET, formatTime, isMilestone } from '../game/session';
import { variants, typedRoundKey, type Variant } from '../game/variants';
import { playSound } from '../game/sound';
import { writeLearned } from '../game/storage';
import { InteractiveAtlas } from './InteractiveAtlas';
import { CountrySilhouette, StreakBanner } from './QuizFeedback';
import { SoundButton } from './SoundButton';
import { ViewButton } from './ViewButton';

type Round = { dataset: string; order: string[]; found: string[]; missed: string[]; elapsed: number; hints: number; review: boolean; ended?: boolean };
const ignoreSelection = () => {};
function freshRound(ids: string[], review = false): Round {
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return { dataset: DATASET, order, found: [], missed: [], elapsed: 0, hints: 0, review };
}
function readRound(key: string, ids: string[]): Round {
  try {
    const round = JSON.parse(localStorage.getItem(key) ?? 'null') as Round | null;
    const validIds = new Set(ids);
    if (round?.dataset === DATASET && Array.isArray(round.order) && round.order.length === ids.length && new Set(round.order).size === ids.length && round.order.every(id => validIds.has(id)) && Array.isArray(round.found) && new Set(round.found).size === round.found.length && round.found.every(id => validIds.has(id)) && round.found.length < ids.length && Array.isArray(round.missed) && round.missed.every(id => validIds.has(id)) && Number.isFinite(round.elapsed) && round.elapsed >= 0 && Number.isInteger(round.hints) && round.hints >= 0 && round.review === false && round.ended !== true) return round;
  } catch { /* Invalid or unavailable storage starts a fresh round. */ }
  return freshRound(ids);
}
export function TypingCountries({ area, expanded, variant, onExit, onHome }: { onHome: () => void; area: Area; expanded: boolean; variant: Exclude<Variant, 'find'>; onExit: () => void }) {
  const [data, setData] = useState<Geography>();
  const [round, setRound] = useState<Round>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [answer, setAnswer] = useState('');
  const [hintDepth, setHintDepth] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(variant === 'outline');
  const [best, setBest] = useState<number | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const composing = useRef(false);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  const lastTick = useRef(performance.now());
  const key = typedRoundKey(variant, area.id, expanded);
  const complete = !!round && (round.ended === true || round.found.length === round.order.length);
  const targetId = round?.order.find(id => !round.found.includes(id));
  const target = data?.features.find(feature => feature.properties.id === targetId);
  const title = variants.find(item => item.id === variant)!.name;

  useEffect(() => {
    let active = true;
    setFailed(false);
    loadGeography().then(geography => {
      if (!active) return;
      const ids = geography.features.filter(feature => inScope(feature.properties, area, expanded)).map(feature => feature.properties.id);
      setData(geography); setRound(readRound(key, ids));
      try { const saved = Number(localStorage.getItem(`${key}.best`)); if (Number.isFinite(saved) && saved > 0) setBest(saved); } catch { /* Optional record. */ }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [area, expanded, key, attempt]);

  useEffect(() => {
    if (!round || complete || paused || !ready) return;
    lastTick.current = performance.now();
    const tick = () => { const now = performance.now(); const elapsed = now - lastTick.current; lastTick.current = now; if (!document.hidden) setRound(current => current ? { ...current, elapsed: current.elapsed + elapsed } : current); };
    const visible = () => { lastTick.current = performance.now(); };
    const timer = window.setInterval(tick, 1000);
    document.addEventListener('visibilitychange', visible);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', visible); };
  }, [!!round, complete, paused, ready]);

  useEffect(() => {
    if (!round || round.review) return;
    try {
      localStorage.setItem(key, JSON.stringify(round));
      if (!writeLearned(round.found)) throw new Error('Progress storage unavailable');
      if (complete) localStorage.setItem(`${key}.review`, JSON.stringify(round.missed));
      if (complete && round.found.length === round.order.length) {
        const previous = Number(localStorage.getItem(`${key}.best`)) || Infinity;
        const time = Math.min(previous, round.elapsed);
        localStorage.setItem(`${key}.best`, String(time)); setBest(time);
        localStorage.setItem(`${key}.review`, JSON.stringify(round.missed));
      }
      setSaveFailed(false);
    } catch { setSaveFailed(true); }
  }, [round, complete, key]);

  useEffect(() => {
    if (!complete) return;
    resultTitle.current?.focus({ preventScroll: true }); playSound('paper');
    const timer = window.setTimeout(() => playSound('stamp'), 600);
    return () => clearTimeout(timer);
  }, [complete]);

  useEffect(() => { if (targetId) { setHintDepth(0); setAnswer(''); input.current?.focus({ preventScroll: true }); } }, [targetId, ready]);
  function submit(text: string, explicit = false) {
    if (!round || !data || complete || paused || !ready) return;
    const match = data.features.find(feature => acceptsAnswer(feature.properties, text));
    if (match && !round.order.includes(match.properties.id)) {
      if (explicit) setFeedback(`${match.properties.name} is outside this scope.`);
      return;
    }
    if (match && (variant === 'all' || match.properties.id === targetId)) {
      const id = match.properties.id;
      if (round.found.includes(id)) { if (explicit) setFeedback('Already found. Try another country.'); return; }
      const now = performance.now(), elapsed = now - lastTick.current;
      lastTick.current = now;
      setRound(current => current ? { ...current, elapsed: current.elapsed + elapsed, found: [...current.found, id] } : current);
      setAnswer(''); setFeedback(`${match.properties.name} — correct!`); playSound('correct', round.found.length);
    } else if (explicit && text.trim()) {
      setFeedback('Try another name.'); playSound('wrong');
      if (variant !== 'all' && targetId) setRound(current => current ? { ...current, missed: [...new Set([...current.missed, targetId])] } : current);
    }
  }
  function hint() {
    if (!target || !round || complete || paused || !ready || hintDepth >= 2) return;
    setRound(current => current ? { ...current, hints: current.hints + 1, missed: [...new Set([...current.missed, target.properties.id])] } : current);
    setHintDepth(value => value + 1);
    setFeedback(hintDepth === 1 ? `It’s ${target.properties.name}. Type the name to continue.` : `Starts with “${target.properties.name.slice(0, Math.min(3, target.properties.name.length))}…”`);
    playSound('hint'); input.current?.focus();
  }
  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (event.code !== 'Space' || event.repeat || event.target instanceof HTMLElement && event.target.closest('textarea,button,[contenteditable]') || event.target instanceof HTMLInputElement && !!event.target.value) return;
      event.preventDefault(); hint();
    };
    document.addEventListener('keydown', keyboard);
    return () => document.removeEventListener('keydown', keyboard);
  });
  if (!round || !data) return <section className="quiz-loading"><h1>{title}</h1><p role="status">{failed ? 'The atlas could not load.' : 'Unfolding your atlas…'}</p>{failed ? <button onClick={() => setAttempt(value => value + 1)}>Retry</button> : null}<button onClick={onExit}>Back to scopes</button></section>;
  const places = new Map(data.features.map(feature => [feature.properties.id, feature.properties]));
  let chain = 0;
  if (targetId && !round.missed.includes(targetId)) for (const id of [...round.found].reverse()) { if (round.missed.includes(id)) break; chain++; }
  const restart = (review = false) => { setRound(freshRound(review ? round.missed : data.features.filter(feature => inScope(feature.properties, area, expanded)).map(feature => feature.properties.id), review)); setFeedback(''); setAnswer(''); setPaused(false); };
  return <section className="quiz-layout typing-layout" aria-label={`${title} round`} data-round-state={complete ? 'complete' : 'playing'}>
    <div className="quiz-map map-stage">
      <StreakBanner count={!complete && isMilestone(chain) ? chain : 0} />
      {variant === 'outline' ? <div className="outline-stage">{target && !complete ? <CountrySilhouette feature={target} /> : null}</div> : <InteractiveAtlas area={area} expanded={expanded} selection={null} onSelect={ignoreSelection} easySelection={false} highlightedId={variant === 'highlight' ? targetId : undefined} answered={round.found} mode="quiz" capture={false} onReady={setReady} />}
      {complete ? <div className="result-surface reveal-card"><article className="typed-result paper"><p className="greetings">Greetings from</p><h1 ref={resultTitle} tabIndex={-1}>{area.name}</h1><h2>{round.found.length === round.order.length ? 'Map complete!' : 'Round complete'}</h2><p>{round.found.length} of {round.order.length} countries · {formatTime(round.elapsed)}</p><p>{round.missed.length} to review · {round.hints} hints</p><button className="button button-navy" onClick={() => restart()}>Play again</button>{round.missed.length ? <button className="button" onClick={() => restart(true)}>Review missed countries</button> : null}<button className="text-action" onClick={onExit}>Choose another map</button></article></div> : null}
      {!complete ? <form className="country-answer paper" onSubmit={event => { event.preventDefault(); if (!composing.current) submit(answer, true); }}><label htmlFor="country-answer">{variant === 'all' ? 'Name any country in this scope' : 'Name this country'}</label><div><input ref={input} id="country-answer" value={answer} autoComplete="off" autoCapitalize="words" spellCheck={false} enterKeyHint="done" disabled={paused || !ready} onCompositionStart={() => { composing.current = true; }} onCompositionEnd={event => { composing.current = false; submit(event.currentTarget.value); }} onChange={event => { setAnswer(event.target.value); if (!composing.current) submit(event.target.value); }} /><button type="submit" disabled={paused || !ready}>Enter ↵</button></div></form> : null}
      {paused ? <div className="pause-screen paper"><h2>The round is paused.</h2><button className="button" onClick={() => setPaused(false)}>Resume</button></div> : null}
    </div>
    <aside className="quiz-sidebar paper"><div className="round-topbar"><button className="round-home" aria-label="Home" onClick={onHome}>⌂</button><button className="round-back" aria-label="Back to areas" onClick={onExit}>‹</button><div className="clock-readout"><span>Time</span><strong>{formatTime(round.elapsed)}</strong>{best != null ? <small>best {formatTime(best)}</small> : null}</div><SoundButton /></div>
      <div className="question-block"><span className="eyebrow">{area.name} · {round.review ? 'Review' : `${round.found.length} / ${round.order.length}`}</span><h1>{title}</h1><progress value={round.found.length} max={round.order.length} aria-label="Countries found" /><small>{expanded ? 'Countries & territories' : 'Countries only'}</small></div>
      <p className="round-feedback" role="status">{feedback || (variant === 'all' ? 'Type countries in any order.' : variant === 'highlight' ? 'Name the country highlighted in red. Zoom out for context.' : 'Name the country from its outline.')}</p>
      <div className="quiz-actions"><ViewButton />{!complete ? <><button className="button button-red hint-button" onClick={hint} disabled={paused || !ready || hintDepth >= 2}>{hintDepth === 0 ? 'Hint' : hintDepth === 1 ? 'Show name' : 'Shown'}</button><button className="text-action" onClick={() => setPaused(value => !value)}>{paused ? 'Resume' : 'Pause'}</button>{variant === 'all' ? <button className="text-action" onClick={() => { setRound(current => current ? { ...current, ended: true, missed: [...new Set([...current.missed, ...current.order.filter(id => !current.found.includes(id))])] } : current); }}>Finish round</button> : null}</> : null}</div>
      <div className="answer-lists"><h2>Found {round.found.length}</h2><ul>{[...round.found].sort((a,b) => places.get(a)!.name.localeCompare(places.get(b)!.name)).map(id => <li key={id}>{places.get(id)?.name}</li>)}</ul><h2>Still to find {round.order.length - round.found.length}</h2><p>{complete ? round.found.length === round.order.length ? 'Every country found.' : 'The remaining countries are ready for review.' : variant === 'all' ? 'Recall the remaining countries from memory.' : 'Keep going, one country at a time.'}</p>{complete ? <ul>{round.order.filter(id => !round.found.includes(id)).map(id => <li key={id}>{places.get(id)?.name}</li>)}</ul> : null}</div>
      {saveFailed ? <p role="status">Progress could not save. You can keep playing.</p> : null}
    </aside>
  </section>;
}
