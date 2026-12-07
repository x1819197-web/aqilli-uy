# Aqilli Uy 3.0 — Zigbee 3.0 & Hibrid AI Smart Home

Lokal **Zigbee 3.0** (Zigbee2MQTT / simulyator) va o'zbekcha **hibrid AI** (`0 ms` qoidalar + lokal `Ollama qwen2.5:3b`) uchun build'siz (Vanilla HTML/CSS/JS ES2022) 3D Spatial Desktop va Mobil PWA boshqaruv tizimi.

## Imkoniyatlar
- **3 ta mavzu (1 bosishda):** `Oltin Tun` (OLED + `#F2D24B`), `Moviy Tun` (OLED + `#3B82F6`), `Sopol Tong` (yorug' keramika).
- **Desktop 3D (`>=1020px`):** chap oltin icon-rail, 5 ta bosiladigan xona nuqtali **3D izometrik villa**, o'ngda jonli xona foto kartasi, 3D quyoshli iqlim kartasi va tezkor AI Orb.
- **Mobil PWA (`<1020px`):** markaziy AI mikrofonli 5-tabli dock, 2×2 burchak nurli 3D qurilma kartalari, buklangan parda slayderlari, **to'liq ekranli 3D AI Ovoz Orbi (`uz-UZ`)**, yoritish Arc Dimmer, TV IR pult.
- **Energiya va Xavfsizlik:** jonli Arc Gauge, Donut taqsimot, `Bugun/Hafta/Oy/Yil` bar chart, Xavfsizlik qalqoni, interaktiv **Zigbee 3.0 Mesh SVG xaritasi + 180s Permit Join radari** va jurnal.
- **Backend upgrade modullari (`server/upgrades/`):**
  - `persistence.py` — SQLite WAL xotira
  - `z2m_adapter.py` — Zigbee2MQTT cover/light/Kelvin/permit_join adapteri
  - `ai_upgrade.py` — Kirill→Lotin, qo'shma buyruqlar, foiz/TV qoidalari (barcha `ai.py` himoyalari saqlangan)
  - `lan_helper.py` — LAN IP banner va ixtiyoriy `AQILLI_UY_PIN`

## Lokal ishga tushirish (demo server)
```bash
pip install aiohttp pyyaml
python server/demo_server.py
```
Brauzerda oching:
- `http://localhost:8777/` — Mobil 390px + Desktop 3D prevyu studiyasi
- `http://localhost:8777/app` — Toza ilova (`server/static/index.html`)

## GitHub Pages jonli demo
`main` branchga push qilgach **Settings → Pages → Source: GitHub Actions** ni tanlang:
- Ilova: `https://<username>.github.io/aqilli-uy/` (statik hostingda avtomatik demo rejimida ochiladi)
- 390px iPhone + Desktop studiya: `https://<username>.github.io/aqilli-uy/studio.html`

> Mavjud FastAPI loyihangizga (`C:\Users\X\Desktop\smarthome`) integratsiya qilish uchun [`OPENCODE_UPGRADE.md`](OPENCODE_UPGRADE.md) fayliga qarang.
