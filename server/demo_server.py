"""
«Aqilli Uy» 2.0 — Jonli Demo & Prevyu Server (aiohttp, port 8777).
HANDOFF.md dagi barcha REST + WebSocket (/ws) API ni to'liq qo'llab-quvvatlaydi
va yangilangan persistence.py, ai_upgrade.py hamda z2m_adapter.py modullarini
real vaqt rejimida ishlatadi.
"""

from __future__ import annotations

import asyncio
import json
import random
import sys
import time
from datetime import datetime
from pathlib import Path
from typing import Any

import yaml
from aiohttp import WSMsgType, web

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
sys.path.insert(0, str(BASE_DIR / "upgrades"))

from ai_upgrade import normalize_uz, parse_rules  # noqa: E402
from lan_helper import print_startup_banner  # noqa: E402
from persistence import StateDB  # noqa: E402
from z2m_adapter import from_z2m_state, to_z2m_payload  # noqa: E402


def now_hms() -> str:
    return datetime.now().strftime("%H:%M:%S")


class SmartHomeDemo:
    def __init__(self) -> None:
        raw = yaml.safe_load((BASE_DIR / "devices.yaml").read_text(encoding="utf-8"))
        self.network: dict[str, Any] = raw.get("network", {})
        self.devices: list[dict[str, Any]] = raw.get("devices", [])
        self.by_id: dict[str, dict[str, Any]] = {d["id"]: d for d in self.devices}
        self.db = StateDB(BASE_DIR / "data" / "smarthome.db")
        self.presence: str = self.db.get_meta("presence", "home") or "home"
        self.clients: set[web.WebSocketResponse] = set()
        self.permit_until: float = 0.0

        # Saqlangan holatlarni SQLite'dan tiklash
        saved_states = self.db.load_device_states()
        for dev in self.devices:
            if dev["id"] in saved_states:
                dev["state"].update(saved_states[dev["id"]])
            else:
                self.db.save_device_state(dev["id"], dev["state"])

        self.history: dict[str, list[float]] = self.db.load_history(limit_per_metric=20)
        if not self.history.get("bedroom.temperature"):
            for v in [21.2, 21.1, 21.0, 21.3, 21.6, 21.9, 22.1, 22.4, 22.6, 22.5, 22.4, 22.3, 22.4]:
                self.db.append_history("bedroom.temperature", v)
            for v in [190, 178, 184, 235, 310, 415, 376, 322, 305, 368, 392, 354, 342]:
                self.db.append_history("hall.power", v)
            self.history = self.db.load_history(limit_per_metric=20)

        self.events: list[dict[str, str]] = self.db.load_events(limit=60)
        if not self.events:
            self.record_event("command", "Server ishga tushdi · SQLite xotira ulangan (10 qurilma)")
            self.record_event("sensor", "Yotoqxona iqlimi: 22.4°C · 48% namlik")
            self.record_event("ai", "Hibrid AI faol: qoidalar (0 ms) + Ollama qwen2.5:3b")

    def record_event(self, category: str, text: str) -> dict[str, str]:
        ev = {"ts": now_hms(), "category": category, "text": text}
        self.events.insert(0, ev)
        del self.events[80:]
        self.db.add_event(ev["ts"], category, text)
        return ev

    async def broadcast(self, msg: dict[str, Any]) -> None:
        if not self.clients:
            return
        raw = json.dumps(msg, ensure_ascii=False)
        dead: list[web.WebSocketResponse] = []
        for ws in list(self.clients):
            try:
                await ws.send_str(raw)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.clients.discard(ws)

    def health_payload(self) -> dict[str, Any]:
        return {
            "ok": True,
            "bus": "local",
            "presence": self.presence,
            "devices": len(self.devices),
            "ai_model": "qwen2.5:3b",
            "ai_error": None,
        }

    def snapshot_payload(self) -> dict[str, Any]:
        return {
            "type": "snapshot",
            "presence": self.presence,
            "network": self.network,
            "health": self.health_payload(),
            "devices": self.devices,
            "history": self.history,
            "events": self.events[:50],
            "permit_join": max(0, int(self.permit_until - time.time())),
        }

    def estimate_power(self) -> int:
        total = 140.0
        for d in self.devices:
            st = d["state"]
            on = str(st.get("state", "")).upper() == "ON"
            if d["type"] == "light" and on:
                br = float(st.get("brightness", 100)) if d.get("dimmable") else 50.0
                total += (br / 100.0) * 18.2
            elif d["type"] == "tv" and on:
                total += 68.0
            elif d["type"] == "plug" and on:
                total += float(st.get("power", 128.4))
        return round(total)

    async def apply_command(self, dev_id: str, payload: dict[str, Any], log_it: bool = True) -> dict[str, Any] | None:
        dev = self.by_id.get(dev_id)
        if not dev:
            return None

        # z2m_adapter orqali real zigbee2mqtt format tekshiruvi
        z2m_out = to_z2m_payload(dev, payload)
        normalized = from_z2m_state(dev, z2m_out)
        dev["state"].update(normalized)

        if dev["type"] == "light":
            if str(dev["state"].get("state", "")).upper() == "OFF":
                dev["state"]["power"] = 0.0
            else:
                dev["state"]["state"] = "ON"
                br = float(dev["state"].get("brightness", 100)) if dev.get("dimmable") else 50.0
                dev["state"]["power"] = round((br / 100.0) * 18.2, 1)

        if dev_id == "motion_hall" and payload.get("occupancy") is True:
            dev["state"]["last_motion"] = "Hozirgina"
            if self.presence == "away":
                ev = self.record_event("alert", "XAVFSIZLIK: Tashqarida rejimida koridorda harakat!")
                await self.broadcast({"type": "event", "event": ev})
                await self.broadcast({
                    "type": "voice",
                    "text": "Diqqat! Tashqarida rejimida koridorda harakat aniqlandi.",
                    "urgent": True,
                })
            elif self.presence == "night":
                await self.apply_command("sw_hall", {"state": "ON"}, log_it=False)
                ev = self.record_event("sensor", "Tungi avtomat: koridor harakati → chiroq yoqildi")
                await self.broadcast({"type": "event", "event": ev})
            else:
                ev = self.record_event("sensor", "Kirish sensori: harakat aniqlandi")
                await self.broadcast({"type": "event", "event": ev})
            asyncio.create_task(self._clear_motion_later())
            log_it = False

        self.db.save_device_state(dev_id, dev["state"])
        await self.broadcast({"type": "state", "device": dev_id, "state": dev["state"]})

        if dev["type"] in ("light", "tv", "plug"):
            await self._refresh_power()

        if log_it:
            summary = ", ".join(f"{k}={v}" for k, v in payload.items())
            ev = self.record_event("command", f"{dev['name']} → {summary}")
            await self.broadcast({"type": "event", "event": ev})

        return dev["state"]

    async def _clear_motion_later(self) -> None:
        await asyncio.sleep(9)
        m = self.by_id.get("motion_hall")
        if m and m["state"].get("occupancy"):
            m["state"]["occupancy"] = False
            m["state"]["last_motion"] = "1 daq oldin"
            self.db.save_device_state("motion_hall", m["state"])
            await self.broadcast({"type": "state", "device": "motion_hall", "state": m["state"]})

    async def _refresh_power(self, jitter: int = 0) -> None:
        p_dev = self.by_id.get("sensor_power")
        if not p_dev:
            return
        pwr = max(45, self.estimate_power() + jitter)
        volt = round(224.2 + random.uniform(-0.9, 0.9), 1)
        p_dev["state"]["power"] = pwr
        p_dev["state"]["voltage"] = volt
        p_dev["state"]["current"] = round(pwr / volt, 2)
        self.db.save_device_state("sensor_power", p_dev["state"])
        self.db.append_history("hall.power", pwr)
        self.history["hall.power"] = (self.history.get("hall.power", []) + [pwr])[-20:]
        await self.broadcast({"type": "state", "device": "sensor_power", "state": p_dev["state"]})

    async def apply_presence(self, mode: str) -> None:
        if mode not in ("home", "away", "night"):
            return
        self.presence = mode
        self.db.set_meta("presence", mode)
        await self.broadcast({"type": "presence", "mode": mode})

        if mode == "away":
            for did in ("sw_living_main", "sw_kitchen", "sw_hall", "tv_living"):
                await self.apply_command(did, {"state": "OFF"}, log_it=False)
            for did in ("curtain_living", "curtain_bedroom"):
                await self.apply_command(did, {"position": 0}, log_it=False)
            msg = "Sahna: Tashqarida — chiroqlar o'chirildi, pardalar yopildi, qo'riqlash yoqildi"
        elif mode == "night":
            for did in ("sw_living_main", "sw_kitchen", "tv_living"):
                await self.apply_command(did, {"state": "OFF"}, log_it=False)
            for did in ("curtain_living", "curtain_bedroom"):
                await self.apply_command(did, {"position": 0}, log_it=False)
            msg = "Sahna: Tunda — sokin uyqu rejimi yoqildi"
        else:
            await self.apply_command("sw_living_main", {"state": "ON", "brightness": 78}, log_it=False)
            await self.apply_command("curtain_living", {"position": 75}, log_it=False)
            await self.apply_command("curtain_bedroom", {"position": 45}, log_it=False)
            msg = "Sahna: Uyda — xush kelibsiz!"

        ev = self.record_event("command", msg)
        await self.broadcast({"type": "event", "event": ev})

    async def handle_chat(self, text: str) -> dict[str, Any]:
        t0 = time.perf_counter()
        states = {d["id"]: d["state"] for d in self.devices}
        res = parse_rules(text, states)
        if res is not None:
            if res.get("presence"):
                await self.apply_presence(res["presence"])
            for act in res.get("actions", []):
                await self.apply_command(act["device"], act["payload"], log_it=False)
            ms = round((time.perf_counter() - t0) * 1000)
            res["ms"] = ms
            ev = self.record_event("ai", f"AI (rules, {ms}ms): «{text}»")
            await self.broadcast({"type": "event", "event": ev})
            return res

        # Erkin savol — demo muhitda Ollama javobini xavfsiz simulyatsiya (actions=[]!)
        await asyncio.sleep(0.85)
        s = normalize_uz(text)
        pwr = self.by_id["sensor_power"]["state"]["power"]
        bed = self.by_id["sensor_bedroom"]["state"]
        if any(k in s for k in ("quvvat", "elektr", "vatt", "tok")):
            reply = (
                f"Hozirgi umumiy iste'mol {pwr} W. Ish stoli rozetkasi va televizor asosiy yuklama. "
                "Savol bo'lgani uchun hech bir qurilma o'zgartirilmadi (actions=[])."
            )
        elif "pard" in s:
            pos = self.by_id["curtain_living"]["state"]["position"]
            reply = (
                f"Mehmonxona pardasi {pos}% ochiq. Real Zigbee2MQTT ulanganda z2m_adapter.py "
                "position bilan birga OPEN/CLOSE buyrug'ini avtomatik moslashtiradi."
            )
        elif any(k in s for k in ("harorat", "namlik", "issiq", "sovuq")):
            reply = f"Yotoqxona {bed['temperature']}°C, namlik {bed['humidity']}%. Qulay me'yor ichida."
        else:
            reply = (
                "Savolingiz lokal Ollama (qwen2.5:3b) qatlamiga tushdi (demo javob). "
                "Xavfsizlik qoidasi bo'yicha savollarga actions=[] qaytariladi."
            )
        ms = round((time.perf_counter() - t0) * 1000)
        ev = self.record_event("ai", f"AI (ollama, {ms}ms): «{text}» → actions=[]")
        await self.broadcast({"type": "event", "event": ev})
        return {"reply": reply, "actions": [], "presence": None, "engine": "ollama", "ms": ms}

    def build_report(self) -> dict[str, str]:
        bed = self.by_id["sensor_bedroom"]["state"]
        pwr = self.by_id["sensor_power"]["state"]
        on_cnt = sum(
            1 for d in self.devices
            if (d["type"] == "cover" and d["state"].get("position", 0) > 0)
            or str(d["state"].get("state", "")).upper() == "ON"
        )
        return {
            "summary": (
                f"Bugungi sarf {pwr.get('energy_today', 4.86)} kWh, joriy yuklama {pwr['power']} W. "
                f"Yotoqxona {bed['temperature']}°C / {bed['humidity']}%. "
                f"Faol qurilmalar: {on_cnt}/{len(self.devices)}."
            ),
            "tip": "Tavsiya: Kechki 18:15 da pardalarni yopib, asosiy chiroqni 60% da ushlash kunlik elektrni ~14% tejaydi.",
        }


async def telemetry_loop(home: SmartHomeDemo) -> None:
    while True:
        await asyncio.sleep(7)
        try:
            await home._refresh_power(jitter=random.randint(-8, 8))
        except Exception:
            pass


def create_app() -> web.Application:
    home = SmartHomeDemo()
    app = web.Application()

    async def on_startup(a: web.Application) -> None:
        a["telemetry_task"] = asyncio.create_task(telemetry_loop(home))

    async def on_cleanup(a: web.Application) -> None:
        a["telemetry_task"].cancel()
        home.db.close()

    app.on_startup.append(on_startup)
    app.on_cleanup.append(on_cleanup)

    # / -> Mobil Titanium frame + Desktop toggle prevyu studiyasi
    async def route_root(_req: web.Request) -> web.FileResponse:
        return web.FileResponse(BASE_DIR / "preview_studio.html")

    # /app -> Toza production index.html (server/static/index.html)
    async def route_app(_req: web.Request) -> web.FileResponse:
        return web.FileResponse(STATIC_DIR / "index.html")

    async def route_health(_req: web.Request) -> web.Response:
        return web.json_response(home.health_payload())

    async def route_snapshot(_req: web.Request) -> web.Response:
        return web.json_response(home.snapshot_payload())

    async def route_command(req: web.Request) -> web.Response:
        body = await req.json()
        st = await home.apply_command(body.get("device", ""), body.get("payload", {}))
        if st is None:
            return web.json_response({"ok": False, "error": "Qurilma topilmadi"}, status=404)
        return web.json_response({"ok": True, "state": st})

    async def route_presence(req: web.Request) -> web.Response:
        body = await req.json()
        await home.apply_presence(body.get("mode", "home"))
        return web.json_response({"ok": True, "presence": home.presence})

    async def route_chat(req: web.Request) -> web.Response:
        body = await req.json()
        res = await home.handle_chat(body.get("text", ""))
        return web.json_response(res)

    async def route_report(_req: web.Request) -> web.Response:
        return web.json_response(home.build_report())

    async def route_permit(req: web.Request) -> web.Response:
        body = await req.json()
        enabled = bool(body.get("enabled", True))
        sec = int(body.get("time", 180)) if enabled else 0
        home.permit_until = time.time() + sec if enabled else 0.0
        await home.broadcast({"type": "permit_join", "seconds": sec})
        ev = home.record_event(
            "command",
            f"Zigbee Permit Join yoqildi ({sec}s)" if enabled else "Zigbee Permit Join yopildi",
        )
        await home.broadcast({"type": "event", "event": ev})
        return web.json_response({"ok": True, "seconds": sec})

    async def route_ws(req: web.Request) -> web.WebSocketResponse:
        ws = web.WebSocketResponse(heartbeat=30)
        await ws.prepare(req)
        home.clients.add(ws)
        try:
            await ws.send_str(json.dumps(home.snapshot_payload(), ensure_ascii=False))
            async for msg in ws:
                if msg.type != WSMsgType.TEXT:
                    continue
                try:
                    data = json.loads(msg.data)
                except json.JSONDecodeError:
                    continue
                t = data.get("type")
                if t == "ping":
                    await ws.send_str('{"type":"pong"}')
                elif t == "command":
                    await home.apply_command(data.get("device", ""), data.get("payload", {}))
                elif t == "presence":
                    await home.apply_presence(data.get("mode", "home"))
                elif t == "chat":
                    res = await home.handle_chat(data.get("text", ""))
                    await ws.send_str(json.dumps({"type": "chat_result", **res}, ensure_ascii=False))
                elif t == "report":
                    rep = home.build_report()
                    await ws.send_str(json.dumps({"type": "report", **rep}, ensure_ascii=False))
        finally:
            home.clients.discard(ws)
        return ws

    app.router.add_get("/", route_root)
    app.router.add_get("/app", route_app)
    app.router.add_get("/api/health", route_health)
    app.router.add_get("/api/snapshot", route_snapshot)
    app.router.add_post("/api/command", route_command)
    app.router.add_post("/api/presence", route_presence)
    app.router.add_post("/api/chat", route_chat)
    app.router.add_get("/api/report", route_report)
    app.router.add_post("/api/permit-join", route_permit)
    app.router.add_get("/ws", route_ws)
    app.router.add_static("/", STATIC_DIR, show_index=False)

    return app


if __name__ == "__main__":
    port = 8777
    print_startup_banner(port)
    web.run_app(create_app(), host="0.0.0.0", port=port, print=None)
