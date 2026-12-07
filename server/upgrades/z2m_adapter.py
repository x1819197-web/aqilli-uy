"""
«Aqilli Uy» — Real Zigbee2MQTT payload adapteri.
HANDOFF.md (9.5-band) dagi cover position moslashuvi, yorqinlik 0-100 <-> 0-254
konvertatsiyasi, invert_position va permit_join so'rovlarini boshqaradi.

Joylashuvi: server/app/z2m_adapter.py
"""

from __future__ import annotations

from typing import Any


def _clamp(val: int, lo: int, hi: int) -> int:
    return max(lo, min(hi, val))


def to_z2m_payload(device_meta: dict[str, Any], payload: dict[str, Any]) -> dict[str, Any]:
    """Ichki UI/AI buyrug'ini real zigbee2mqtt/<id>/set formatiga o'tkazadi."""
    dev_type = device_meta.get("type", "")
    out = dict(payload)

    # 1. Parda (cover): position 0..100 -> state OPEN/CLOSE + position
    if dev_type == "cover":
        invert = bool(device_meta.get("invert_position", False))
        if "stop" in out and out.pop("stop"):
            return {"state": "STOP"}
        if "position" in out:
            pos = _clamp(int(round(float(out["position"]))), 0, 100)
            z2m_pos = 100 - pos if invert else pos
            out["position"] = z2m_pos
            if pos == 0:
                out["state"] = "CLOSE"
            elif pos == 100:
                out["state"] = "OPEN"
            else:
                out.setdefault("state", "OPEN")
        elif "state" in out:
            st = str(out["state"]).upper()
            if st in ("ON", "OPEN"):
                out["state"] = "OPEN"
                out["position"] = 0 if invert else 100
            elif st in ("OFF", "CLOSE"):
                out["state"] = "CLOSE"
                out["position"] = 100 if invert else 0

    # 2. Chiroq (light): UI 1..100 foiz -> z2m 1..254 (agar kerak bo'lsa)
    elif dev_type == "light":
        if "brightness" in out and device_meta.get("z2m_brightness_254", True):
            raw = float(out["brightness"])
            if raw <= 100:
                out["brightness"] = _clamp(int(round((raw / 100.0) * 254)), 1, 254)
        # color_temp Kelvin (2700..6500) -> z2m mireds (154..370)
        if "color_temp" in out:
            ct = float(out["color_temp"])
            if ct >= 1000:
                out["color_temp"] = _clamp(int(round(1_000_000 / ct)), 153, 500)

    return out


def from_z2m_state(device_meta: dict[str, Any], raw_state: dict[str, Any]) -> dict[str, Any]:
    """Real zigbee2mqtt/<id> holatini ichki store/UI formatiga keltiradi."""
    dev_type = device_meta.get("type", "")
    out = dict(raw_state)

    if dev_type == "cover" and "position" in out:
        pos = _clamp(int(round(float(out["position"]))), 0, 100)
        if bool(device_meta.get("invert_position", False)):
            pos = 100 - pos
        out["position"] = pos
        out["state"] = "OPEN" if pos > 0 else "CLOSE"

    elif dev_type == "light":
        if "brightness" in out:
            br = float(out["brightness"])
            if br > 100:
                out["brightness"] = _clamp(int(round((br / 254.0) * 100)), 1, 100)
        if "color_temp" in out:
            ct = float(out["color_temp"])
            if 100 <= ct <= 600:
                out["color_temp"] = _clamp(int(round(1_000_000 / ct / 100) * 100), 2700, 6500)

    return out


def permit_join_request(enabled: bool = True, seconds: int = 180) -> tuple[str, dict[str, Any]]:
    """z2m bridge permit_join topic va JSON payload qaytaradi."""
    topic = "zigbee2mqtt/bridge/request/permit_join"
    payload = {"value": bool(enabled), "time": _clamp(int(seconds), 0, 254) if enabled else 0}
    return topic, payload
