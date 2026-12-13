"""Import one reviewed country/level from checksum-pinned local source files.

Usage: python scripts/import-subdivisions.py REVIEW.json SOURCE.geojson METADATA.json
Shapely 2.1.2 is an import-time tool only; see docs/subdivision-data.md.
"""
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / '.preview/import-tools'))
import shapely
from shapely.geometry import shape, mapping
from shapely.geometry.polygon import orient


def checked(path, checksum):
    raw = Path(path).read_bytes()
    if hashlib.sha256(raw).hexdigest() != checksum:
        raise ValueError('Source differs from reviewed SHA-256: ' + str(path))
    return json.loads(raw)


def rounded(value, decimals):
    return [round(n, decimals) for n in value] if value and isinstance(value[0], (int, float)) else [rounded(v, decimals) for v in value]


def main():
    config = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    data = checked(sys.argv[2], config['geometrySHA256'])
    metadata = checked(sys.argv[3], config['metadataSHA256'])
    checks = config.get('metadataChecks', {'boundaryISO': config['country'], 'boundaryType': config['sourceLevel'], 'boundaryID': config.get('boundaryID'), 'boundaryLicense': config['license']})
    for key, expected in checks.items():
        if metadata.get(key) != expected:
            raise ValueError('Unreviewed metadata field: ' + key)
    units = {unit['sourceId']: unit for unit in config['units']}
    if len(units) != len(config['units']) or len({unit['id'] for unit in units.values()}) != len(units):
        raise ValueError('Duplicate reviewed IDs')
    fields = config.get('sourceFields', {'id': 'shapeID', 'name': 'shapeName', 'iso': 'shapeISO', 'country': 'shapeGroup', 'level': 'shapeType'})
    excluded = {unit['sourceId']: unit for unit in config.get('excludedUnits', [])}
    features = []
    source_seen = set()
    for feature in data['features']:
        p = feature['properties']
        source_id = p[fields['id']]
        if source_id in source_seen:
            raise ValueError('Duplicate source ID')
        source_seen.add(source_id)
        unit = units.get(source_id) or excluded[source_id]
        if p[fields['name']] != unit['sourceName'] or p[fields['iso']] != unit['sourceISO']:
            raise ValueError('Unreviewed source name or code')
        for key, expected in [('country', config['country']), ('level', config['sourceLevel'])]:
            if fields.get(key) and p[fields[key]] != expected:
                raise ValueError('Unexpected source country or level')
        if source_id in units:
            features.append(feature)
    if source_seen != set(units) | set(excluded) or len(data['features']) != config.get('sourceUnitCount', len(units)):
        raise ValueError('Coverage differs from reviewed unit count')
    originals = [shape(feature['geometry']) for feature in features]
    if not shapely.coverage_is_valid(originals):
        raise ValueError('Source is not a valid, non-overlapping polygon coverage')
    simplified = shapely.coverage_simplify(originals, config['simplifyDegrees'])
    seen = set()
    output = []
    polygon_counts = {}
    for feature, original, geometry in zip(features, originals, simplified):
        p = feature['properties']
        unit = units[p[fields['id']]]
        if p[fields['id']] in seen:
            raise ValueError('Unreviewed or duplicated source identity')
        seen.add(p[fields['id']])
        if original.geom_type not in ('Polygon', 'MultiPolygon') or original.is_empty or not original.is_valid:
            raise ValueError('Invalid source geometry: ' + unit['id'])
        polygons = list(geometry.geoms) if geometry.geom_type == 'MultiPolygon' else [geometry]
        old = list(original.geoms) if original.geom_type == 'MultiPolygon' else [original]
        if len(old) != len(polygons) or sum(len(p.interiors) for p in old) != sum(len(p.interiors) for p in polygons):
            raise ValueError('Simplification removed an island or hole: ' + unit['id'])
        polygons = [orient(polygon, sign=-1) for polygon in polygons]
        geometry = shapely.MultiPolygon(polygons) if geometry.geom_type == 'MultiPolygon' else polygons[0]
        mapped = mapping(geometry)
        mapped = {'type': mapped['type'], 'coordinates': rounded(mapped['coordinates'], config['coordinateDecimals'])}
        final = shape(mapped)
        if final.is_empty or not final.is_valid or abs(final.area / original.area - 1) > .01:
            raise ValueError('Rounded geometry failed validity/area check: ' + unit['id'])
        polygon_counts[unit['id']] = len(polygons)
        output.append({'type': 'Feature', 'id': unit['id'], 'properties': {**unit, 'country': config['country'], 'level': config['level']}, 'geometry': mapped})
    output.sort(key=lambda feature: feature['id'])
    if not shapely.coverage_is_valid([shape(feature['geometry']) for feature in output]):
        raise ValueError('Imported boundaries developed gaps or overlapping edges')
    result = (json.dumps({'type': 'FeatureCollection', 'features': output}, ensure_ascii=False, separators=(',', ':')) + '\n').encode('utf-8')
    directory = ROOT / 'src/data/subdivisions' / config['country']
    directory.mkdir(parents=True, exist_ok=True)
    audit = {**config, 'shapelyVersion': shapely.__version__, 'outputSHA256': hashlib.sha256(result).hexdigest(), 'outputBytes': len(result), 'polygonCounts': polygon_counts}
    (directory / (config['level'] + '.geojson')).write_bytes(result)
    (directory / (config['level'] + '-source.json')).write_text(json.dumps(audit, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"Imported {len(output)} reviewed units, {len(result):,} bytes; retained every source polygon and hole.")


if __name__ == '__main__':
    main()
