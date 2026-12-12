"""Extract original flag artwork without redesigning it. Usage: python scripts/import-flag-map.py path/to/Flag_map_of_the_World.svg"""
from pathlib import Path
import copy,hashlib,json,re,sys,xml.etree.ElementTree as E
ROOT=Path(__file__).resolve().parent.parent
manifest_path=ROOT/'src/data/flags/map-art.json'
manifest=json.loads(manifest_path.read_text(encoding='utf-8'))
source=Path(sys.argv[1]);raw=source.read_bytes()
if hashlib.sha256(raw).hexdigest()!=manifest['sha256']:raise ValueError('Reference SVG differs from the reviewed source')
r=E.fromstring(raw);ids={e.get('id'):e for e in r.iter() if e.get('id')}
E.register_namespace('','http://www.w3.org/2000/svg');E.register_namespace('xlink','http://www.w3.org/1999/xlink')
ns='{http://www.w3.org/2000/svg}'
def refs(element):
 text=E.tostring(element,encoding='unicode')
 return set(re.findall(r'url\(#([^)]*)\)',text)+re.findall(r'href="#([^"]*)"',text))
folder=ROOT/'public/flag-map';folder.mkdir(exist_ok=True)
associations=json.loads((ROOT/'src/data/flags/associations.json').read_text(encoding='utf-8'))
for place,entry in manifest['entries'].items():
 content=E.Element(ns+'g')
 for index in [entry['index'],*entry.get('companions',[])]:
  element=copy.deepcopy(r[index][entry['child']] if 'child' in entry else r[index]);element.attrib.pop('clip-path',None)
  # Atlas supplies its own border; preserve internal flag detail strokes.
  if entry.get('background'):element.attrib.pop('stroke',None)
  content.append(element)
 local={e.get('id') for e in content.iter() if e.get('id')};pending=sorted(refs(content)-local);done=set();defs=E.Element(ns+'defs')
 while pending:
  key=pending.pop()
  if key in done or key in local:continue
  done.add(key)
  if key not in ids:raise ValueError(f'Missing source reference {key}')
  element=copy.deepcopy(ids[key]);defs.append(element);pending.extend(sorted(refs(element)-local-done))
 b=entry['box'];svg=E.Element(ns+'svg',{'viewBox':f"{b['x']} {b['y']} {b['width']} {b['height']}",'width':str(min(4096,max(512,round(b['width']*3)))),'height':str(min(4096,max(512,round(b['width']*3)))*b['height']/b['width']),'preserveAspectRatio':'none'})
 svg.append(defs)
 if entry.get('background'):svg.append(E.Element(ns+'rect',{**{k:str(v) for k,v in b.items()},'fill':entry['background']}))
 svg.append(content)
 # Discard editor-only foreignObject fallbacks, retaining their SVG alternatives.
 for parent in svg.iter():
  for child in list(parent):
   if child.tag.endswith('foreignObject'):parent.remove(child)
 output=E.tostring(svg,encoding='utf-8',xml_declaration=True)
 (folder/f'{place}.svg').write_bytes(output)
 entry['asset']=associations[place]['asset'];entry['sha256']=hashlib.sha256(output).hexdigest()
manifest_path.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"Extracted {len(manifest['entries'])} original flag-map artworks")
