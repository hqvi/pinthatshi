import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { acceptsAnswer, hasLongerAnswer } from '../src/game/aliases.ts';
import { createSession, answer } from '../src/game/session.ts';

test('typing accepts familiar aliases, accents and punctuation without cross-country matches', () => {
  for (const text of ['USA','U.S.A.','United States','United States of America']) assert.ok(acceptsAnswer({id:'USA',name:'United States of America'},text));
  assert.ok(acceptsAnswer({id:'TUR',name:'Turkey'},'Türkiye'));
  assert.ok(acceptsAnswer({id:'SWZ',name:'Eswatini'},'Swaziland'));
  assert.ok(acceptsAnswer({id:'CIV',name:'Ivory Coast'},'Côte d’Ivoire'));
  assert.ok(!acceptsAnswer({id:'COD',name:'Democratic Republic of the Congo'},'Republic of the Congo'));
  assert.ok(!acceptsAnswer({id:'KOR',name:'South Korea'},'North Korea'));
  assert.ok(!acceptsAnswer({id:'USA',name:'United States of America'},''));
});
test('every Natural Earth country and territory accepts its displayed name', async () => {
  const data = JSON.parse(await readFile(new URL('../src/assets/places.geojson',import.meta.url),'utf8'));
  for (const {properties:place} of data.features) assert.ok(acceptsAnswer(place,place.name),place.name);
});
test('repeated wrong pins and out-of-scope places never increase mistakes', () => {
  let round = createSession(['A','B','C','D'],'test',false,'distinct',false,()=>.999);
  round = answer(round,'B');
  assert.equal(answer(round,'B'),round);
  assert.equal(answer(round,'outside'),round);
  round = answer(round,'C'); assert.equal(round.mistakes,2); assert.equal(round.hintStage,0);
  round = answer(round,'D'); assert.equal(round.mistakes,3); assert.equal(round.hintStage,2);
});


test('auto-submit can distinguish countries that are prefixes of longer names',()=>{
 for(const [short,long,id] of [['Niger','Nigeria','NGA'],['Dominica','Dominican Republic','DOM'],['Guinea','Guinea-Bissau','GNB']]) {
  assert.ok(hasLongerAnswer({id,name:long},short));
  assert.ok(!acceptsAnswer({id,name:long},short));
 }
 assert.ok(acceptsAnswer({id:'NER',name:'Niger'},'Niger'));
 assert.ok(acceptsAnswer({id:'KNA',name:'Saint Kitts and Nevis'},'St Kitts & Nevis'));
 assert.ok(acceptsAnswer({id:'ARE',name:'United Arab Emirates'},'UAE'));
});

 test('common display names preserve formal aliases and optional articles', async()=>{
  const {countryName}=await import('../src/map/names.ts');
  for(const [id,old,text] of [['PHL','Philippines','Philippines'],['NLD','Netherlands','the Netherlands'],['CZE','Czech Republic','Czech Republic'],['CHN',"People's Republic of China",'China'],['USA','United States of America','USA']]) {
    const place={id,name:countryName(id,old)};
    assert.ok(acceptsAnswer(place,text)); assert.ok(acceptsAnswer(place,old));
  }
  assert.equal(countryName('PHL','Philippines'),'the Philippines');
  assert.equal(countryName('CZE','Czech Republic'),'Czechia');
  assert.equal(countryName('DOM','Dominican Republic'),'Dominican Republic');
 });

test('compiled aliases refresh when place metadata changes and do not leak between subjects',()=>{
 const place={id:'custom',name:'Old name',aliases:['Legacy']};
 assert.ok(acceptsAnswer(place,'Legacy'));assert.ok(hasLongerAnswer(place,'Old'));
 place.name='New name';place.aliases=['Modern'];
 assert.equal(acceptsAnswer(place,'Old name'),false);assert.equal(acceptsAnswer(place,'Legacy'),false);assert.ok(acceptsAnswer(place,'Modern'));
 place.id='USA';assert.ok(acceptsAnswer(place,'United States'));
 const city={id:'capital-USA',name:'Washington',aliases:['Washington DC']};
 assert.equal(acceptsAnswer(city,'USA'),false);assert.ok(acceptsAnswer(city,'Washington DC'));
 assert.ok(acceptsAnswer(place,'USA'));assert.equal(acceptsAnswer(city,''),false);
});
