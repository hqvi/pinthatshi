import test from 'node:test';
import assert from 'node:assert/strict';
import { createSession,answer,postpone,finish,hint,streak,targetId,summarize,isSession } from '../src/game/session.ts';
import { freshRound,postponeTyped,finishTyped,cleanTyped,resumableTypingRound } from '../src/game/typing-round.ts';
import { clearLearned,readProgress,writeSession,recordKey } from '../src/game/storage.ts';
import { answerStreak } from '../src/game/answer-feedback.ts';
const fresh=()=>createSession(['A','B','C','D','E'],'test',false,'session',false,()=>.999);
test('Find postpones without credit, keeps review flags, and resets streak across reload',()=>{
 let s=answer(answer(answer(fresh(),'A'),'B'),'C');assert.equal(streak(s),3);
 s=postpone(s);assert.equal(targetId(s),'E');assert.equal(s.answers.length,3);assert.equal(streak(s),0);assert.ok(isSession(s));
 s=JSON.parse(JSON.stringify(s));s=answer(s,'E');assert.equal(streak(s),1);assert.equal(targetId(s),'D');
 assert.equal(postpone(s),s,'cannot postpone the last unresolved country');
 s=answer(s,'D');assert.equal(summarize(s).found,5);assert.equal(summarize(s).firstTry,4);assert.equal(summarize(s).perfect,false);assert.deepEqual(summarize(s).reviewIds,['D']);
});
test('postponed hint and mistake state survives a full queue rotation',()=>{
 let s=answer(hint(fresh()),'E');s=postpone(s);assert.ok(isSession(s));
 for(const id of ['B','C','D','E'])s=answer(s,id);
 assert.equal(targetId(s),'A');assert.equal(s.hintStage,1);assert.equal(s.mistakes,1);assert.equal(streak(s),0);
 s=answer(s,'A');assert.equal(summarize(s).hints,1);assert.equal(summarize(s).mistakes,1);
});
test('ending Find preserves answered countries, sends all unresolved to review and never creates Best',()=>{
 let raw=null;const store={getItem:()=>raw,setItem:(_,v)=>raw=v};
 const s=finish(answer(fresh(),'A'));assert.ok(isSession(s));assert.equal(summarize(s).found,1);assert.deepEqual(summarize(s).reviewIds,['B','C','D','E']);assert.ok(!summarize(s).perfect);
 writeSession(s,store);assert.equal(readProgress(store).records[recordKey('test',false)].perfectBestMs,null);
});
test('typed postponement keeps flags and streak state, preserves hints, and does not mark found',()=>{
 let r={...freshRound(['A','B','C']),order:['A','B','C'],found:['A'],hintDepths:{B:1},missed:['B']};
 r=postponeTyped(r);assert.deepEqual(r.found,['A']);assert.equal(r.order.find(id=>!r.found.includes(id)),'C');assert.equal(answerStreak(r.found.slice(r.streakStart),r.missed),0);
 assert.ok(resumableTypingRound(JSON.parse(JSON.stringify(r)),['A','B','C'],false));assert.equal(r.hintDepths.B,1);
 r={...r,found:['A','C','B']};assert.equal(cleanTyped(r),false);assert.deepEqual(r.missed,['B']);
});
test('typed finish and clean eligibility distinguish assistance, review and incomplete rounds',()=>{
 const r=freshRound(['A','B']);assert.deepEqual(finishTyped({...r,found:['A']}).missed,['B']);
 assert.ok(cleanTyped({...r,found:['A','B']}));
 for(const extra of [{hints:1},{missed:['A']},{postponed:['A']},{review:true},{ended:true}])assert.equal(cleanTyped({...r,found:['A','B'],...extra}),false);
});
test('global learned reset preserves records and old saves cannot repopulate old answers',()=>{
 let raw=null;const store={getItem:()=>raw,setItem:(_,v)=>raw=v};let s=answer(fresh(),'A');writeSession(s,store);
 const completed=answer(createSession(['Z'],'other',false,'best'), 'Z');writeSession(completed,store);
 assert.deepEqual(readProgress(store).learned.sort(),['A','Z']);assert.ok(clearLearned(store));assert.deepEqual(readProgress(store).learned,[]);
 writeSession(s,store);assert.deepEqual(readProgress(store).learned,[],'old cleanup cannot resurrect learned countries');
 s=answer({...s,learnedEpoch:readProgress(store).learnedEpoch},'B');writeSession(s,store);assert.deepEqual(readProgress(store).learned,['B']);
 assert.equal(readProgress(store).records[recordKey('other',false)].perfectBestMs,0);assert.ok(readProgress(store).rounds[recordKey('test',false)]);
});
