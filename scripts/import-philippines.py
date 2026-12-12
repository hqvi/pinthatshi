"""Import a pinned, attributed Philippines preview pack. Run with Python 3."""
import concurrent.futures
import hashlib
import json
from pathlib import Path
import urllib.request
from shapely.geometry import shape, mapping
from shapely import make_valid
from shapely.ops import unary_union

REVISION = "c723de5be61a2445cb1494d4f8c00ec211a30601"
BASE = f"https://raw.githubusercontent.com/faeldon/philippines-json-maps/{REVISION}/"
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src/data/philippines"
L = "Luzon"
V = "Visayas"
M = "Mindanao"
GROUPS = {1:L,2:L,3:L,4:L,5:L,6:V,7:V,8:V,9:M,10:M,11:M,12:M,13:L,14:L,16:M,17:L,18:V,19:M}
checksums = {}
# PSA independent component city roster, checked 12 December 2026.
# https://psa.gov.ph/classification/psgc/iccs
ICCS = {'0105518000','0203135000','0501724000','0803738000','1908703000'}

def read(path):
    cached = ROOT / '.preview/ph-city-sources' / Path(path).name
    if 'municities-provdist-' in path and cached.exists():
        raw = cached.read_bytes()
    else:
        with urllib.request.urlopen(BASE + path, timeout=60) as response:
            raw = response.read()
    return path, raw

def round_coordinates(geometry):
    def visit(value):
        return [round(n, 5) for n in value] if value and isinstance(value[0], (int,float)) else [visit(v) for v in value]
    return {"type":geometry["type"],"coordinates":visit(geometry["coordinates"])}

def feature(f, level):
    p = f["properties"]
    code = str(p[f"adm{level}_psgc"]).zfill(10)
    region = str(p["adm1_psgc"]).zfill(10)
    kind = "region" if level == 1 else "province" if p["geo_level"] == "Prov" else "context"
    return {"type":"Feature", "id":code, "properties":{
        "id":code, "name":p[f"adm{level}_en"], "regionId":region,
        "kind":kind, "islandGroup":GROUPS[int(region[:2])]
    }, "geometry":round_coordinates(f["geometry"])}

def save(name, value):
    (OUT / name).write_text(json.dumps(value, ensure_ascii=False, separators=(",",":")) + "\n", encoding="utf-8")

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    country_path = "latest/geojson/country/medres/country.0.01.json"
    paths = [country_path, "latest/manifest.json", "LICENSE"]
    paths += [f"latest/geojson/regions/medres/provdists-region-{r*100000000}.0.01.json" for r in GROUPS]
    regions = []
    provinces = []
    context = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for path, raw in pool.map(read, paths):
            checksums[path] = hashlib.sha256(raw).hexdigest()
            if path == "LICENSE":
                (ROOT / "public/licenses/philippines-json-maps-MIT.txt").write_bytes(raw.rstrip() + b"\n")
            elif path == "latest/manifest.json":
                upstream = json.loads(raw)
            else:
                for original in json.loads(raw)["features"]:
                    f = feature(original, 1 if path == country_path else 2)
                    (regions if f["properties"]["kind"] == "region" else provinces if f["properties"]["kind"] == "province" else context).append(f)
    city_paths = [f"latest/geojson/provdists/medres/municities-provdist-{int(f['id'])}.0.01.json" for f in provinces]
    cities = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        for path, raw in pool.map(read, city_paths):
            checksums[path] = hashlib.sha256(raw).hexdigest()
            for f in json.loads(raw)['features']:
                p = f['properties']
                code, parent = str(p['adm3_psgc']).zfill(10), str(p['adm2_psgc']).zfill(10)
                if p['geo_level'] == 'City' and (code[:5] != parent[:5] or code in ICCS):
                    cities.append({'type':'Feature','id':code,'properties':{'id':code,'name':p['adm3_en'],
                        'regionId':str(p['adm1_psgc']).zfill(10),'kind':'context',
                        'islandGroup':GROUPS[int(str(p['adm1_psgc']).zfill(10)[:2])]},'geometry':round_coordinates(f['geometry'])})
    assert len(cities) == 22, len(cities) # 17 HUCs outside NCR and five ICCs.
    masks = unary_union([make_valid(shape(f['geometry'])) for f in cities])
    for f in provinces:
        g = make_valid(shape(f['geometry'])).difference(masks)
        if g.geom_type == 'GeometryCollection':
            g = unary_union([p for p in g.geoms if p.geom_type in ('Polygon','MultiPolygon')])
        assert not g.is_empty and g.geom_type in ('Polygon','MultiPolygon')
        f['geometry'] = round_coordinates(mapping(g))
    context.extend(cities)
    assert len(regions) == 18, len(regions)
    assert len(provinces) == 82, [(f["properties"]["name"],f["properties"]["kind"]) for f in provinces]
    for name, features in [("regions.json",regions),("provinces.json",provinces),("context.json",context)]:
        save(name,{"type":"FeatureCollection","features":sorted(features,key=lambda f:f["id"])})
    land = unary_union([make_valid(shape(f['geometry'])) for f in regions]).simplify(.008, preserve_topology=True)
    save('detail-mask.json', round_coordinates(mapping(land)))
    save("source.json",{"dataset":"ph-psgc-2026q3-med-2","revision":REVISION,"upstream":upstream,"resolution":"medres, upstream topology-preserving keep-shapes simplification; coordinates rounded to 5 decimal places; independent city land subtracted with Shapely 2.1.2","checksums":checksums,"counts":{"regions":len(regions),"provinces":len(provinces),"context":len(context)}})
    print("Imported",len(regions),"regions,",len(provinces),"provinces and",len(context),"non-province context shapes.")

if __name__ == "__main__":
    main()
