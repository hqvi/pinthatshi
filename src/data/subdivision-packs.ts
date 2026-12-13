export type SubdivisionPack = {
  countryId: string; name: string; adapter: 'philippines' | 'generic'; documentation: string;
  version?: string; attribution?: string;
  wrapLongitude?: boolean;
  levels: readonly { id: string; name: string; count: number; noun?: string; plural?: string }[];
};
/** Availability means an audited, playable pack, not just a boundary download. */
export const subdivisionPacks = {
  USA: {
    countryId: 'USA', name: 'United States', adapter: 'generic', version: 'usa-states-2018-v1', wrapLongitude: true,
    attribution: 'U.S. Census Bureau / geoBoundaries · 2018 cartographic boundaries · Public domain · adapted for display.',
    levels: [{ id: 'states', name: 'States', count: 50, noun: 'state', plural: 'states' }],
    documentation: 'docs/subdivision-data.md',
  },
  GBR: {
    countryId: 'GBR', name: 'United Kingdom', adapter: 'generic', version: 'gbr-countries-2021-v1',
    attribution: 'Eurostat / European Commission via geoBoundaries · 2021 · CC BY 4.0 · boundaries simplified for display.',
    levels: [{ id: 'countries', name: 'Constituent Countries', count: 4, noun: 'constituent country', plural: 'constituent countries' }],
    documentation: 'docs/subdivision-data.md',
  },
  IDN: {
    countryId: 'IDN', name: 'Indonesia', adapter: 'generic', version: 'idn-provinces-2026-v1',
    attribution: '© OpenStreetMap contributors · ODbL 1.0 · Geofabrik / ahsa29, October 2026 · adapted boundaries.',
    levels: [{ id: 'provinces', name: 'Provinces', count: 38, noun: 'province', plural: 'provinces' }],
    documentation: 'docs/subdivision-data.md',
  },
  PHL: {
    countryId: 'PHL',
    name: 'Philippines',
    levels: [{ id: 'regions', name: 'Regions', count: 18 }, { id: 'provinces', name: 'Provinces', count: 82 }],
    documentation: 'docs/philippines-map.md',
    // The existing adapter retains its exact storage keys and data versions.
    adapter: 'philippines',
  },
  CAN: {
    countryId: 'CAN', name: 'Canada', adapter: 'generic', version: 'can-adm1-2023-v1',
    attribution: 'Adapted from Statistics Canada, Province/Territory Boundary File, geoBoundaries 2023 reference. This does not constitute an endorsement by Statistics Canada of this product.',
    levels: [{ id: 'provinces-territories', name: 'Provinces and Territories', count: 13, noun: 'province or territory', plural: 'provinces and territories' }],
    documentation: 'docs/subdivision-data.md',
  },
} as const satisfies Record<string, SubdivisionPack>;

export function subdivisionPack(id: string) {
  return Object.hasOwn(subdivisionPacks, id) ? subdivisionPacks[id as keyof typeof subdivisionPacks] : undefined;
}
