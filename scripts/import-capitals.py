import json,unicodedata,sys,zipfile,hashlib
from pathlib import Path
# Supply the pinned Natural Earth GeoJSON and reviewed GeoNames cities500.zip.
raw=Path(sys.argv[1]).read_bytes();archive=Path(sys.argv[2]).read_bytes()
for data,file in [(raw,'source.json'),(archive,'geonames-source.json')]:
 expected=json.loads(Path('src/data/capitals',file).read_text(encoding='utf-8'))['sha256']
 if hashlib.sha256(data).hexdigest()!=expected:raise ValueError('Source differs from reviewed checksum')
ne=json.loads(raw)['features'];gn=[]
for line in zipfile.ZipFile(__import__('io').BytesIO(archive)).read('cities500.txt').decode('utf-8').splitlines():
 p=line.split('\t')
 if p[6]=='P' and (p[7] in ['PPLC','PPLG'] or p[1] in ['Ngerulmud','Ciudad de la Paz','Oyala']):gn.append({'id':p[0],'name':p[1],'ascii':p[2],'coordinates':[float(p[5]),float(p[4])],'country':p[8]})
places=json.loads(Path('src/assets/places.geojson').read_text(encoding='utf-8'))['features'];ass=json.loads(Path('src/data/flags/associations.json').read_text(encoding='utf-8'));out={}
iso={'NLY':'BQ','GUF':'GF','GLP':'GP','MTQ':'MQ','MYT':'YT','REU':'RE','BLM':'BL','MAF':'MF','SPM':'PM','NCL':'NC','SHN':'SH','NSV':'SJ','SDS':'SS'}
unavailable={'ATC':'No permanent population or established capital.','HMD':'No permanent population or established capital.','NJM':'No established capital; research station is not a quiz capital.','ATF':'No established capital; research stations are not treated as capitals.','IOT':'No established civilian capital under the selected convention.','KAS':'Disputed area without an established capital.','SGS':'No permanent civilian population or established capital.','TKL':'No single official capital; the atolls have separate administrative centres.','NRU':'No official capital. Yaren is the government district, not a designated capital.','SAH':'No unambiguous single capital under this quiz convention; competing claims require separate treatment.'}
chosen={'ZAF':'Pretoria','BOL':'Sucre','BEN':'Porto-Novo','CIV':'Yamoussoukro','TZA':'Dodoma','LKA':'Sri Jayawardenepura Kotte','MYS':'Kuala Lumpur','NLD':'Amsterdam','MSR':'Brades','CAN':'Ottawa','HRV':'Zagreb','KEN':'Nairobi','SWZ':'Mbabane','BDI':'Gitega','KAZ':'Astana','PLW':'Ngerulmud','GNQ':'Ciudad de la Paz','PAZ':'Ponta Delgada','PMD':'Funchal','PSX':'Ramallah','CYN':'Nicosia','SOL':'Hargeisa','ISR':'Jerusalem','SDS':'Juba'}
notes={'CHE':'Bern is the federal city and seat of government; Switzerland has no formally designated capital.','ZAF':'Administrative capital; Cape Town and Bloemfontein serve other capital functions.','BOL':'Constitutional capital; La Paz is the seat of government.','BEN':'Official capital; Cotonou is the seat of government.','CIV':'Official capital; Abidjan remains a major administrative centre.','TZA':'Official capital; Dar es Salaam is the former capital.','LKA':'Legislative capital; Colombo serves other government functions.','MYS':'National capital; Putrajaya is the administrative centre.','NLD':'Constitutional capital; The Hague is the seat of government.','MSR':'De facto administrative centre; Plymouth remains the official capital.','BDI':'Political capital since 2019; Bujumbura remains the economic capital.','KAZ':'Current city name; Nur-Sultan is accepted as a former name of the same city.','PLW':'National capital; Melekeok is the surrounding state, not the quiz city.','GNQ':'Capital since 2 January 2026; Malabo is the former capital.','PSX':'Administrative-seat quiz convention; East Jerusalem is claimed as capital. No sovereignty determination.','ISR':'Israeli capital convention; international recognition and the status of Jerusalem are disputed.','CYN':'Northern Nicosia administrative-seat convention for the separate Hard roster entry. No sovereignty determination.','SOL':'Hargeisa administrative-seat convention for the separate Hard roster entry. Easy uses unified Somalia.','PAZ':'Ponta Delgada quiz convention; the autonomous region has multiple administrative seats.','PMD':'Autonomous regional capital.'}
def norm(s):return ''.join(c for c in unicodedata.normalize('NFKD',s).lower() if c.isascii() and c.isalnum())
for f in places:
 id=f['properties']['id'];code=(iso.get(id) or ass.get(id,{}).get('asset') or '').upper()
 if id in unavailable:out[id]={'name':None,'aliases':[],'coordinates':None,'note':unavailable[id],'source':None};continue
 nc=[c for c in ne if c['properties']['adm0_a3']==('SSD' if id=='SDS' else id) and c['properties']['adm0cap']==1];gc=[c for c in gn if c['country']==code]
 name=chosen.get(id) or (nc[0]['properties']['name'] if nc else gc[0]['name'] if len(gc)==1 else None)
 candidate=next((g for g in gc if norm(g['name'])==norm(name or '') or norm(g['ascii'])==norm(name or '')),None)
 n=next((c for c in ne if norm(c['properties']['name'])==norm(name or '') and (c['properties']['adm0_a3'] in [id,'SSD'] or id in ['PAZ','PMD'])),None)
 if candidate:coords=candidate['coordinates'];src='geonames:'+candidate['id'];aliases=[candidate['ascii']]
 elif n:coords=n['geometry']['coordinates'];src='natural-earth:'+str(n['properties']['ne_id']);aliases=[n['properties']['nameascii']]
 else:out[id]={'name':None,'aliases':[],'coordinates':None,'note':'Capital coordinate/source review pending; not enabled.','source':None};continue
 out[id]={'name':name,'aliases':sorted(set(a for a in aliases if a and a!=name)),'coordinates':coords,'note':notes.get(id,''),'source':src}
out['CYN']['name']='North Nicosia'
out['CYN']['aliases']=['Northern Nicosia','Lefkosa','Lefkoşa']
# Common English spelling variants, not different administrative seats.
for id,aliases in {'USA':['Washington','Washington DC','Washington D.C.'],'KAZ':['Nur-Sultan','Nur Sultan'],'UKR':['Kyiv','Kiev'],'LKA':['Sri Jayewardenepura Kotte','Sri Jayawardenapura Kotte','Kotte'],'TLS':['Dili'],'CIV':['Yamoussoukro'],'BTN':['Thimphu','Thimbu'],'MEX':['Mexico City','Ciudad de Mexico'],'BRA':['Brasilia','Brasília']}.items():
 if out[id]['name']:out[id]['aliases']=sorted(set(out[id]['aliases']+aliases))
Path('src/data/capitals/capitals.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print('Supported:',sum(bool(x['name']) for x in out.values()));print('Unavailable:',[(id,c['note']) for id,c in out.items() if not c['name']])
