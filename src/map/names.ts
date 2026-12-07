/** Common English map names; IDs and saved progress remain unchanged. */
const names: Record<string, string> = {
  CHN: 'China', TWN: 'Taiwan', CZE: 'Czechia', FSM: 'Micronesia',
  USA: 'the United States', GBR: 'the United Kingdom',
  PHL: 'the Philippines', NLD: 'the Netherlands', BHS: 'the Bahamas', GMB: 'the Gambia',
  ARE: 'the United Arab Emirates', MDV: 'the Maldives',
  MHL: 'the Marshall Islands', SLB: 'the Solomon Islands',
  COD: 'DR Congo', COG: 'Republic of the Congo', CYN: 'Northern Cyprus',
};
export function countryName(id: string, original: string): string { return names[id] ?? original; }
