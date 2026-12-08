import type { Place } from './geography';
const owners:Record<string,string>={Finland:'FIN','United States of America':'USA','United Kingdom':'UK',Netherlands:'NLD',Australia:'AUS',Portugal:'PRT','New Zealand':'NZL',Denmark:'DNK',France:'FRA',China:'CHN',Norway:'NOR'};
/** Only label source-recorded associations; disputed/unassigned areas stay unlabelled. */
export function territoryOwner(place?: Pick<Place,'kind'|'parent'>|null):string { return place?.kind==='area'?owners[place.parent]??'':''; }
