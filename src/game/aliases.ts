import { normalizeAnswer } from '../map/scope.ts';
const aliases: Record<string, readonly string[]> = {
  CHN: ['China', "People's Republic of China"],
  CYN: ['Northern Cyprus', 'Turkish Republic of Northern Cyprus'],
  USA: ['USA', 'US', 'United States', 'United States of America', 'America'],
  GBR: ['UK', 'United Kingdom', 'Great Britain', 'Britain'],
  KOR: ['South Korea', 'Republic of Korea'], PRK: ['North Korea', 'DPRK'],
  RUS: ['Russia', 'Russian Federation'], CZE: ['Czechia', 'Czech Republic'],
  TUR: ['Turkey', 'Türkiye'], CIV: ['Ivory Coast', "Cote d Ivoire"],
  COD: ['DR Congo', 'DRC', 'Democratic Republic of Congo', 'Democratic Republic of the Congo'],
  COG: ['Republic of Congo', 'Republic of the Congo', 'Congo Brazzaville'],
  SWZ: ['Eswatini', 'Swaziland'], TLS: ['Timor Leste', 'East Timor'],
  CPV: ['Cabo Verde', 'Cape Verde'], MMR: ['Myanmar', 'Burma'],
  VAT: ['Vatican', 'Vatican City', 'Holy See'], LAO: ['Laos', 'Lao PDR'],
  VNM: ['Vietnam', 'Viet Nam'], BRN: ['Brunei', 'Brunei Darussalam'],
  MKD: ['North Macedonia', 'Macedonia'], BHS: ['Bahamas', 'The Bahamas'],
  GMB: ['Gambia', 'The Gambia'], FSM: ['Micronesia', 'Federated States of Micronesia'],
  STP: ['Sao Tome and Principe'], ATG: ['Antigua and Barbuda'],
  ARE: ['UAE', 'United Arab Emirates'], CAF: ['CAR', 'Central African Republic'],
  PNG: ['PNG', 'Papua New Guinea'], NZL: ['NZ', 'New Zealand'],
  LCA: ['St Lucia', 'Saint Lucia'], KNA: ['St Kitts and Nevis', 'Saint Kitts and Nevis'],
  VCT: ['St Vincent', 'Saint Vincent', 'St Vincent and the Grenadines', 'Saint Vincent and Grenadines'],
  IRL: ['Ireland', 'Republic of Ireland'], IRN: ['Iran', 'Islamic Republic of Iran'],
  SYR: ['Syria', 'Syrian Arab Republic'], TZA: ['Tanzania', 'United Republic of Tanzania'],
  MDA: ['Moldova', 'Republic of Moldova'], PSE: ['Palestine', 'State of Palestine'],
  TWN: ['Taiwan', 'Republic of China'], MAC: ['Macao', 'Macau'],
};
let lastText:string|undefined,lastKey='';
const key = (text: string) => {
  if(text!==lastText){lastKey=normalizeAnswer(text.replace(/&/g, ' and ')).replace(/^the /, '').replace(/ /g, '');lastText=text;}
  return lastKey;
};
type AnswerPlace={id:string;name:string;aliases?:readonly string[]};
const compiled=new WeakMap<AnswerPlace,{id:string;name:string;aliases?:readonly string[];keys:string[]}>();
function names(place:AnswerPlace){
  const saved=compiled.get(place);
  if(saved&&saved.id===place.id&&saved.name===place.name&&saved.aliases===place.aliases)return saved.keys;
  const keys=[place.name,...(place.aliases??[]),...(aliases[place.id]??[])].map(key);
  compiled.set(place,{id:place.id,name:place.name,aliases:place.aliases,keys});return keys;
}
export function acceptsAnswer(place: { id: string; name: string; aliases?: readonly string[] }, text: string): boolean {
  const answer = key(text);
  return !!answer && names(place).includes(answer);
}
/** Defer auto-submit when Niger, Dominica or Guinea could still be a longer name. */
export function hasLongerAnswer(place: { id: string; name: string; aliases?: readonly string[] }, text: string): boolean {
  const answer = key(text);
  return !!answer && names(place).some(name => name.startsWith(answer) && name !== answer);
}
