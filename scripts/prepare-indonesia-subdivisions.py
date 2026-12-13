"""Reproduce province unions from checksum-pinned, unmodified district files.

Usage: python scripts/prepare-indonesia-subdivisions.py REVIEW.json CACHE_DIR OUTPUT.geojson
Download the manifest's inputSources to CACHE_DIR first. No live API or network access.
"""
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / '.preview/import-tools'))
from shapely.geometry import shape, mapping
from shapely.ops import unary_union
import shapely

config = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
directory, output = Path(sys.argv[2]), Path(sys.argv[3])
units = {unit['sourceId']: unit for unit in config['units']}
features = []
districts = set()
for source in config['inputSources']:
    raw = (directory / source['file']).read_bytes()
    if hashlib.sha256(raw).hexdigest() != source['sha256']:
        raise ValueError('District source differs from reviewed checksum')
    data = json.loads(raw)
    code = source['file'].removeprefix('MapProvince_').removesuffix('.geojson')
    unit = units[code]
    if len(data['features']) != source['districtCount']:
        raise ValueError('Unexpected district count')
    for feature in data['features']:
        district = feature['properties']['osmId']
        if feature['properties']['province'] != unit['sourceName']:
            raise ValueError('District belongs to a different source province')
        if district in districts:
            raise ValueError('Duplicate district identity')
        districts.add(district)
    geometry = unary_union([shape(feature['geometry']) for feature in data['features']])
    features.append({'type': 'Feature', 'properties': {'code': code, 'province': unit['sourceName']}, 'geometry': mapping(geometry)})
if len(features) != 38 or len(districts) != 514 or not shapely.coverage_is_valid([shape(f['geometry']) for f in features]):
    raise ValueError('Indonesia coverage does not match the reviewed 38 provinces / 514 districts')
result = (json.dumps({'type': 'FeatureCollection', 'features': features}, separators=(',', ':'), ensure_ascii=False) + '\n').encode('utf-8')
if hashlib.sha256(result).hexdigest() != config['geometrySHA256']:
    raise ValueError('Province unions differ from the reviewed prepared checksum')
output.write_bytes(result)
print(f'Prepared {len(features)} provinces from {len(districts)} districts.')
