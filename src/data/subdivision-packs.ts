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
} as const;

export function subdivisionPack(id: string) {
  return Object.hasOwn(subdivisionPacks, id) ? subdivisionPacks[id as keyof typeof subdivisionPacks] : undefined;
}
