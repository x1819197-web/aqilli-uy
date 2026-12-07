# Aqilli Uy 3.0 — OpenCode uchun yangilash qo'llanmasi

Ushbu paket sizning `C:\Users\X\Desktop\smarthome` (`HANDOFF.md`) loyihangiz uchun **100% mos, build'siz (Vanilla HTML/CSS/JS ES2022 + Python stdlib)** to'liq **3.0 dizayn va backend takomillashtirish** to'plamidir.

---

## 1. Nimalar yangilandi (3.0 dizayn — siz yuborgan 4 ta namuna asosida)

- **3 ta mavzu (1 bosishda):**
  - **Oltin Tun (`gold`, asosiy):** OLED qora `#050605` + erigan oltin `#F2D24B` + zumrad `#34D399` yoritish.
  - **Moviy Tun (`blue`):** Chuqur tungi OLED `#03060C` + elektr ko'k `#3B82F6` / moviy `#38BDF8`.
  - **Sopol Tong (`light`):** Iliq yorug' keramika `#EBEDE8`.
- **Desktop (`>=1020px`, 3-ustunli Homesync maketi):**
  - Chap vertikal slim icon-rail (faol tugma yorqin oltin `#F2D24B`).
  - Markazda **3D izometrik villa (`assets/house_3d.webp`)** + **5 ta bosiladigan xona nuqtasi** (`Zal`, `Yotoqxona`, `Oshxona`, `Koridor`, `Ish xonasi`).
  - Pastda shaffof hozirlik rejimi pill-qatori (`Uyda`, `Tashqarida`, `Tunda`, `Kino`, `Harakat testi`).
  - O'ng panelda **tanlangan xona jonli foto kartasi (`room_*.webp`)**, **3D quyoshli iqlim kartasi (`sun_orb.webp`, Bugun/Hafta)** va **tezkor AI Orb** kartasi.
- **Mobil (`<1020px`, PWA, 5-tabli markaziy AI mikrofonli suzuvchi dock):**
  1. **Uy (`home`):** Oltin pastki nurli holat/ogohlantirish banneri, ixcham 3D villa, 4 ta tezkor kvadrat rejim tugmasi, **2×2 burchak nurli 3D qurilma kartalari** (`dev_thermostat`, `dev_plug`, `dev_bulb`, `dev_sensor`), `dev_tv` kartasi, **2 ta jonli buklangan parda** va qo'shimcha chiroqlar.
  2. **Xonalar (`rooms`):** 5 ta real xona foto-kartalari (`room_*.webp`, umumiy toggle + ichki qurilmalar) va **5 ta aqilli ssenariy** (`Uyqu`, `Uyga qaytish`, `Ishdan ketish`, `Kino`, `Tonggi uyg'onish`).
  3. **AI (`ai`):** 3 qatlamli bosib aylantiriladigan hisobot kartalari steki, **katta oltin pastki nurli mikrofon halqasi**, **to'liq ekranli jonli 3D AI Ovoz Orbi (`ai_orb.webp` + Web Speech STT `uz-UZ`)**, va hibrid chat (`Qoidalar · 0 ms` / `Ollama · qwen2.5:3b`).
  4. **Energiya (`stats`):** Jonli yarim-doira **Arc Gauge**, ko'p rangli **Donut** diagramma, `Bugun / Hafta / Oy / Yil` yorqin uchli **Bar chart**, qurilma sarfi ro'yxati va AI tavsiyalar.
  5. **Tarmoq (`security`):** Yorqin **Xavfsizlik qalqoni** + 4 xona jonli oynasi + harakat testi, interaktiv **Zigbee 3.0 Mesh SVG xaritasi + 180s Permit Join radari**, va filtrli **Jurnal**.
- **Nativ Bottom Sheet oynalar:**
  - **Yoritish:** `dev_bulb.webp` + **barmoq bilan buraladigan SVG Arc Dimmer** + Kelvin rang harorati tugmalari va spektr chizig'i.
  - **Parda:** Katta jonli deraza + slayder + `0 / 50 / 100%` + raw JSON.
  - **Televizor:** `dev_tv.webp` + to'liq IR pult.
  - **Sozlamalar:** Mavzu tanlash, TTS (`uz-UZ`), tarmoq/AI ma'lumotlari.

---

## 2. Loyiha auditi va backend yaxshilanishlar

| # | Topilgan kamchilik | Yechim moduli |
|---|---|---|
| 1 | `127.0.0.1:8777` (va `HANDOFF.md` dagi `127.07.0.1` xatosi) — telefondan Wi-Fi orqali ochilmaydi | `0.0.0.0:8777` + `upgrades/lan_helper.py` |
| 2 | Server qayta yonganda holat, jurnal va tarix yo'qoladi | `upgrades/persistence.py` (`sqlite3` WAL) |
| 3 | Real Zigbee2MQTT cover `state: OPEN/CLOSE + position` va `0–254` brightness kutadi | `upgrades/z2m_adapter.py` |
| 4 | AI kirill alifbosi, qo'shma buyruqlar (`va`/`keyin`) va foizlarni to'liq qamramagan | `upgrades/ai_upgrade.py` (eski barcha himoyalar saqlangan) |
| 5 | Telefonda ekran o'chganda WebSocket uziladi | `app.js` (backoff `1→8s`, `25s` ping, `visibilitychange`) |
| 6 | Bosh ekranga ilova sifatida o'rnatib bo'lmaydi | PWA: `manifest.json`, `sw.js`, `icon.svg` |

> **Muhim:** `ai.py` dagi barcha sinovdan o'tgan himoyalar saqlanadi: `detect_presence` ustuvorligi (`actions=[]`), `0 ms` qoidalar, savollarda majburiy `actions=[]`, `parse_model_json()`, echo-filtr, KV-cache statik/dinamik prompt bo'linishi, aniq xona so'zlarining umumiy `"yorug'lik"` dan oldin kelishi.

---

## 3. Paket tuzilmasi

```text
aqilli-uy/
├── OPENCODE_UPGRADE.md          # Ushbu qo'llanma
├── aqilli_uy_preview.html       # Mustaqil oflayn interaktiv prevyu (13 ta WebP ichida)
└── server/
    ├── devices.yaml             # 10 ta qurilma + role, parent, model, invert_position
    ├── demo_server.py           # Sinov serveri (aiohttp, 0.0.0.0:8777)
    ├── preview_studio.html      # 390px Mobil / Desktop 3D studiya qobig'i
    ├── static/                  # -> C:\Users\X\Desktop\smarthome\server\static\ ga ko'chiring
    │   ├── index.html
    │   ├── style.css
    │   ├── app.js
    │   ├── manifest.json
    │   ├── sw.js
    │   ├── icon.svg
    │   └── assets/              # 13 ta optimallashtirilgan WebP (~300 KB jami)
    │       ├── house_3d.webp
    │       ├── ai_orb.webp
    │       ├── sun_orb.webp
    │       ├── dev_bulb.webp
    │       ├── dev_thermostat.webp
    │       ├── dev_plug.webp
    │       ├── dev_sensor.webp
    │       ├── dev_tv.webp
    │       ├── room_living.webp
    │       ├── room_bedroom.webp
    │       ├── room_kitchen.webp
    │       ├── room_hall.webp
    │       └── room_study.webp
    └── upgrades/                # -> C:\Users\X\Desktop\smarthome\server\app\ ga ko'chiring
        ├── persistence.py
        ├── z2m_adapter.py
        ├── ai_upgrade.py
        └── lan_helper.py
```

---

## 4. OpenCode'ga tayyor topshiriq (Ctrl+C / Ctrl+V)

```text
C:\Users\X\Desktop\smarthome loyihamni yangilangan aqilli-uy/ 3.0 paketiga o'tkaz:

1. Frontend:
   - aqilli-uy/server/static/ ichidagi barcha fayllarni (jumladan assets/*.webp papkasini) server/static/ ga ko'chir.
   - Build step qo'shma, tashqi CDN qo'shma (Vanilla ES2022, 'use strict', F5 yangilash saqlansin).
   - FastAPI StaticFiles /assets/*.webp, /manifest.json, /sw.js, /icon.svg ni 200 OK bilan berishini tekshir.

2. Backend (qo'shimcha pip paketsiz, Python 3.14):
   - aqilli-uy/server/upgrades/*.py modullarini server/app/ ga ko'chir.
   - persistence.py (StateDB, SQLite WAL, data/smarthome.db) ni state, presence, events va sparkline tarixiga ula.
   - uvicorn host'ni 0.0.0.0:8777 ga o'zgartir (HANDOFF.md dagi 127.07.0.1 xatosini ham tuzat) va ishga tushishda lan_helper.print_startup_banner(8777) ni chaqir.
   - POST /api/permit-join ({"enabled": bool, "time": 180}) endpointini va WS permit_join xabarini qo'sh; z2m_adapter.py ni real MQTT/zigbee2mqtt rejimiga ula.
   - ai_upgrade.py dagi kirill→lotin normalize_uz, qo'shma buyruqlar va foiz/TV qoidalarini ai.py ga integratsiya qil.
   - MUHIM: ai.py dagi mavjud himoyalarni O'CHIRMA (parse_model_json, echo-filter, static/dynamic KV-cache split, xona kalit so'zlari tartibi, savollarda actions=[], local_presence ustuvorligi).
   - devices.yaml ga role, parent, model, invert_position maydonlarini qo'sh (10 ta qurilma ID si o'zgarmasin).

3. Tekshiruv:
   - node --check server/static/app.js server/static/sw.js
   - python -m py_compile server/app/*.py
   - Mavjud 9 ta AI testini + "pardani yop va chiroqni o'chir", "пардани ярмига оч", "chiroqni 40 foizga qo'y", "televizor ovozini 35 qil" testlarini ishlat.
   - Keraksiz fayllar va __pycache__ qoldirma.
```

---

## 5. Telefonga PWA ilova sifatida o'rnatish

1. Kompyuter va telefon bitta Wi-Fi tarmog'ida bo'lsin.
2. `run.bat` ni ishga tushiring — terminalda `http://192.168.x.x:8777` manzili chiqadi.
3. **Android (Chrome):** manzilni oching → `⋮` → **«Bosh ekranga qo'shish» / «Ilovani o'rnatish»**.
4. **iPhone (Safari):** manzilni oching → **Ulashish (↑)** → **«Bosh ekranga qo'shish»**.

> Eslatma: Ovozli mikrofon (Web Speech STT) ayrim mobil brauzerlarda faqat `localhost` yoki `HTTPS` da ishlaydi; LAN HTTP da matnli chat va TTS odatdagidek ishlaydi.
