"""依 chapters/*.json 產生目錄 toc.json（檔名 <篇序>-<章序>.json，依檔名排序）。"""
import json, pathlib

root = pathlib.Path(__file__).parent
toc = []
for p in sorted((root / 'chapters').glob('*.json')):
    c = json.loads(p.read_text(encoding='utf-8'))
    assert c['pian'] and c['ch'] and c['paras'], p
    toc.append({'f': p.stem, 'pian': c['pian'], 'ch': c['ch']})
(root / 'toc.json').write_text('[\n' + ',\n'.join(json.dumps(c, ensure_ascii=False) for c in toc) + '\n]\n', encoding='utf-8')
print(f'{len(toc)} 章 → toc.json')
