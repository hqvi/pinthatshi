import { normalizeAnswer } from '../map/scope.ts';
const aliases: Record<string, readonly string[]> = {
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
};
export function acceptsAnswer(place: { id: string; name: string }, text: string): boolean {
  const answer = normalizeAnswer(text).replace(/ /g, '');
  return !!answer && [place.name, ...(aliases[place.id] ?? [])].some(name => normalizeAnswer(name).replace(/ /g, '') === answer);
}
