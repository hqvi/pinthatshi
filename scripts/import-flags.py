"""Reproduce the versioned local flag assets using only Python's standard library."""
from pathlib import Path
import hashlib
import io
import json
import urllib.request
import zipfile
ROOT=Path(__file__).resolve().parent.parent
manifest=json.loads((ROOT/'src/data/flags/source.json').read_text(encoding='utf-8'))
revision=manifest['revision']
def fetch(url):
    request=urllib.request.Request(url,headers={'User-Agent':'GeoGame educational flag importer'})
    return urllib.request.urlopen(request,timeout=60).read()
archive=zipfile.ZipFile(io.BytesIO(fetch(f'https://codeload.github.com/hampusborgos/country-flags/zip/{revision}')))
folder=f'country-flags-{revision}'
extras={'azores.svg':'https://upload.wikimedia.org/wikipedia/commons/6/6c/Flag_of_the_Azores.svg',
        'madeira.svg':'https://upload.wikimedia.org/wikipedia/commons/a/a4/Flag_of_Madeira.svg'}
for filename,expected in manifest['assets'].items():
    raw=fetch(extras[filename]) if filename in extras else archive.read(f'{folder}/svg/{filename}')
    if hashlib.sha256(raw).hexdigest()!=expected:
        raise ValueError(f'{filename}: source changed; review it before updating the pinned hash')
    (ROOT/'public/flags'/filename).write_bytes(raw)
print(f"Verified and imported {len(manifest['assets'])} flag assets.")
