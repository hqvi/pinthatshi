/** Visual similarity groups for hard Flag Match distractors (ordered from most specific to broader families). */
const SIMILAR_FLAG_GROUPS: readonly (readonly string[])[] = [
  // Serrated / Dragon / Distinct Non-Rectangular & Maroon/Orange
  ['BTN', 'QAT', 'BHR', 'NPL'],
  // Horizontal Yellow-Blue-Red
  ['COL', 'ECU', 'VEN'],
  // Horizontal Red-White-Blue & Red-White-Blue with emblems
  ['NLD', 'LUX', 'PRY', 'HRV'],
  ['RUS', 'SVK', 'SVN', 'SRB'],
  // Horizontal Red-White-Black
  ['YEM', 'SYR', 'IRQ', 'EGY', 'SDN'],
  // Horizontal Red-White-Green
  ['TJK', 'HUN', 'IRN', 'BGR', 'OMN'],
  // Horizontal Red-White (bicolors, tribands, crescents, leaves)
  ['IDN', 'MCO', 'POL', 'SGP', 'GRL'],
  ['AUT', 'LVA', 'LBN', 'PER', 'CAN'],
  ['TUR', 'TUN', 'CHE', 'DNK', 'HKG', 'IMN', 'KGZ'],
  // Horizontal Blue-White-Blue & sky-blue/white
  ['NIC', 'SLV', 'HND', 'ARG', 'GTM', 'URY'],
  ['FIN', 'GRC', 'ISR', 'SOM', 'FSM', 'EST'],
  // Horizontal Orange-White-Green & vertical equivalents
  ['IND', 'NER', 'IRL', 'CIV'],
  // Horizontal Red-Yellow-Green / Pan-African
  ['GHA', 'BOL', 'ETH', 'MMR', 'LTU', 'COG'],
  ['GIN', 'MLI', 'SEN', 'CMR', 'BEN', 'GNB', 'STP'],
  // Horizontal Blue-Red
  ['HTI', 'LIE', 'LAO', 'KHM', 'THA', 'CRI', 'PRK'],
  // Horizontal Green-White / Green-Yellow / Crescent & Star
  ['PAK', 'DZA', 'MRT', 'TKM', 'SAU', 'NGA', 'NFK'],
  ['AZE', 'UZB', 'LBY', 'COM', 'MDV', 'MYS'],
  // Vertical Tricolors (Blue/Green/Black/Red/White)
  ['FRA', 'ITA', 'ROU', 'TCD', 'BEL', 'AND', 'MDA'],
  ['MEX', 'ITA', 'IRL', 'CIV', 'NGA', 'PER', 'CAN'],
  ['AFG', 'KEN', 'MWI', 'ZWE', 'ZMB', 'MOZ'],
  // Nordic Crosses
  ['DNK', 'NOR', 'SWE', 'FIN', 'ISL', 'ALD', 'FRO'],
  // Blue & Yellow
  ['UKR', 'SWE', 'KAZ', 'PLW', 'BIH', 'BRB', 'NRU'],
  // Stars & Stripes / Canton Stars
  ['USA', 'LBR', 'MYS', 'CHL', 'PRI', 'CUB', 'TWN', 'WSM'],
  ['AUS', 'NZL', 'FJI', 'TUV', 'COK', 'NIU'],
  // British Blue/Red Ensigns
  ['GBR', 'BMU', 'CYM', 'FLK', 'MSR', 'PCN', 'SHN', 'TCA', 'VGB', 'AIA', 'IOT', 'SGS'],
  // Pan-Arab (Triangles + Stripes)
  ['ARE', 'KWT', 'JOR', 'PSE', 'SDN', 'SSD', 'DJI', 'ERI'],
  // Red-White-Blue Triangles / Chevrons / Stars
  ['PHL', 'CZE', 'CUB', 'PRI', 'PAN', 'DOM', 'TLS', 'CPV'],
  // Central/South American & Caribbean
  ['BRA', 'JAM', 'GUY', 'SUR', 'DMA', 'GRD', 'KNA', 'LCA', 'VCT', 'ATG', 'BHS', 'TTO'],
  // Red/Yellow/Black/White/Blue
  ['DEU', 'BEL', 'ESP', 'PRT', 'AGO', 'PNG', 'UGA', 'ZWE'],
  ['JPN', 'BGD', 'PLW', 'KOR', 'MNG', 'BTN', 'NPL', 'LKA'],
  ['CHN', 'VNM', 'MAR', 'KGZ', 'MKD', 'ALB', 'MNE'],
  ['GEO', 'ENG', 'CHE', 'TON', 'MLT', 'VAT', 'SMR'],
  ['CYP', 'KOS', 'VAT', 'SMR', 'MHL', 'FSM'],
  ['ZAF', 'NAM', 'BWA', 'SWZ', 'LSO', 'TZA', 'RWA', 'BDI'],
];

const SIMILAR_BY_ID = new Map<string, string[]>();
for (const group of SIMILAR_FLAG_GROUPS) {
  for (const id of group) {
    let list = SIMILAR_BY_ID.get(id);
    if (!list) {
      list = [];
      SIMILAR_BY_ID.set(id, list);
    }
    for (const other of group) {
      if (other !== id && !list.includes(other)) {
        list.push(other);
      }
    }
  }
}

/** Return visually similar flag IDs for a target, ordered from closest to broader matches. */
export function similarFlags(id: string): readonly string[] {
  return SIMILAR_BY_ID.get(id) ?? [];
}
