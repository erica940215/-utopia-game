#!/usr/bin/env python3
"""產生所有自製模型 → models/<檔名>.glb
第一次使用：cd tools/models && npm i three@0.128.0
之後改 animals.js / world.js，再執行：
  python3 tools/models/export.py            全部重新輸出
  python3 tools/models/export.py u_tree     只輸出檔名開頭符合的"""
import base64, json, pathlib, sys
from playwright.sync_api import sync_playwright
here=pathlib.Path(__file__).resolve().parent; models=here.parent.parent/'models'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']); pg=b.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto((here/'export.html').as_uri()); out=pg.evaluate('f=>exportAll(f)',sys.argv[1:]); b.close()
if errs: sys.exit('錯誤：'+'; '.join(errs))
for k,v in out.items():
    f=models/f'{k}.glb'; f.write_bytes(base64.b64decode(v['data'])); print(f'{f.name:32s}{f.stat().st_size//1024:6d} KB {v["verts"]:7d} 頂點')
