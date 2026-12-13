export type SubdivisionPack = {
  countryId: string; name: string; adapter: 'philippines' | 'generic'; documentation: string;
  version?: string; attribution?: string;
  levels: readonly { id: string; name: string; count: number; noun?: string; plural?: string }[];
};
/** Availability means an audited, playable pack, not just a boundary download. */
export const subdivisionPacks = {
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
