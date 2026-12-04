#!/usr/bin/env python3
"""產生自製動物模型 → models/u_<物種id>.glb
第一次使用：cd tools/animals && npm i three@0.128.0
之後改 animals.js，再執行 python3 tools/animals/export.py"""
import base64, pathlib, sys
from playwright.sync_api import sync_playwright
here=pathlib.Path(__file__).resolve().parent; models=here.parent.parent/'models'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']); pg=b.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto((here/'export.html').as_uri()); out=pg.evaluate('exportAll()'); b.close()
if errs: sys.exit('錯誤：'+'; '.join(errs))
for k,v in out.items():
    f=models/f'u_{k}.glb'; f.write_bytes(base64.b64decode(v)); print(f.name, f.stat().st_size//1024,'KB')
