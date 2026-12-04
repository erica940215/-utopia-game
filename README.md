# 烏托邦 Utopia

冰原遠征 × 動物園經營的網頁 3D 遊戲。

- `index.html`：遊戲本體（Three.js）
- `data/*.json`：設定表（物種、物資、裝備、站點、平衡數值）。新增內容只要改這裡
- 存檔：Supabase（Email 登入後跨裝置同步），未登入時存在本機

## 素材來源（皆為 CC0，可免費商用）
- 自製模型（`u_` 開頭）：部分動物、樹木、第一人稱武器、火車頭與車廂。程序建模，原始碼在 `tools/models/`（改完執行 `python3 tools/models/export.py`）
- 動物、魚、自然物件：[Quaternius](https://quaternius.com)（經由 [quaternius-showcase](https://github.com/trebeljahr/quaternius-showcase) 取得）
- 舊版火車：[Kenney](https://kenney.nl) Train Kit（設定保留在 assets.json 的 train._kenney）
- 地形材質：[ambientCG](https://ambientcg.com)
- 物種資料：臺北市立動物園開放資料
- 寫實動物：[0 A.D.](https://play0ad.com) © [Wildfire Games](https://www.wildfiregames.com/)，[CC-BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)。`models/0ad/` 內的檔案由原始 .dae 轉檔而來，依同授權釋出。轉檔流程見 `tools/import_0ad.py`
