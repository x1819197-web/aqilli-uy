"""
«Aqilli Uy» — Takomillashtirilgan o'zbekcha deterministik AI qoidalar qatlami.
Mavjud ai.py himoyalarini (savol -> actions=[], local_presence ustuvorligi,
parse_model_json, echo-filter) SAQLAGAN holda quyidagilarni qo'shadi:
  - Kirill -> Lotin normalizatsiyasi (ovozli STT ham 0ms qoidaga tushadi)
  - Ko'p buyruqli gaplar ("pardani yop va chiroqni o'chir")
  - Foiz / son ajratish ("chiroqni 40 foizga qo'y", "pardani yarim och", "tv ovozi 30")
  - Aniq xona so'zlari avval, umumiy "yorug'lik" OXIRIDA

Joylashuvi: server/app/ai_upgrade.py (ai.py ichida chaqiriladi)
"""

from __future__ import annotations

import json
import re
from typing import Any

_CYR_MAP = str.maketrans(
    {
        "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "yo",
        "ж": "j", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m",
        "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
        "ф": "f", "х": "x", "ц": "ts", "ч": "ch", "ш": "sh", "ъ": "'", "ы": "i",
        "ь": "", "э": "e", "ю": "yu", "я": "ya", "ў": "o'", "қ": "q", "ғ": "g'",
        "ҳ": "h",
    }
)

_RE_QUESTION = re.compile(
    r"\?|\b(nima uchun|nega|qancha|qanday|necha|qaysi|kim|bormi|qachon)\b"
)
_RE_STATUS = re.compile(
    r"\b(holat|status|qanday qurilmalar|hisobot|nimalar yoniq|xulosa)\b"
)
_RE_SPLIT = re.compile(r"\s*(?:,|;|\bva\b|\bhamda\b|\bkeyin\b)\s*")
_RE_NUM = re.compile(r"\b(\d{1,3})\s*(?:%|foiz|foyiz)?\b")


def normalize_uz(text: str) -> str:
    s = (text or "").strip().lower().translate(_CYR_MAP)
    s = re.sub(r"[‘’`ʼ´]", "'", s)
    return re.sub(r"\s+", " ", s)


def detect_presence(text: str) -> str | None:
    s = normalize_uz(text)
    if _RE_QUESTION.search(s):
        return None
    if re.search(r"\b(men ketaman|ketdim|uydan chiq|tashqarida rejim|ketayapman)\b", s):
        return "away"
    if re.search(r"\b(men keldim|keldim|uydaman|uyga qaytdim|uyda rejim)\b", s):
        return "home"
    if re.search(r"\b(tunda|uxlayman|xayrli tun|tungi rejim|uyqu)\b", s):
        return "night"
    return None


def parse_rules(text: str, devices_state: dict[str, dict[str, Any]]) -> dict[str, Any] | None:
    """
    Ishonchli topilsa: {reply, actions, presence, engine='rules'}.
    Topilmasa yoki erkin savol bo'lsa: None (Ollama chaqiriladi).
    """
    s = normalize_uz(text)
    if not s:
        return None

    is_q = bool(_RE_QUESTION.search(s))
    is_status = bool(_RE_STATUS.search(s))

    # 1. Presence ustuvor (actions har doim [])
    pres = detect_presence(s)
    if pres:
        labels = {
            "away": "«Tashqarida» rejimi yoqildi. Chiroqlar va TV o'chirildi, pardalar yopildi, qo'riqlash faol.",
            "home": "Xush kelibsiz! «Uyda» rejimi yoqildi.",
            "night": "Xayrli tun! «Tunda» rejimi yoqildi.",
        }
        return {"reply": labels[pres], "actions": [], "presence": pres, "engine": "rules"}

    # 2. Holat / qurilmalar savoli (0ms)
    if is_status:
        bed = devices_state.get("sensor_bedroom", {})
        pwr = devices_state.get("sensor_power", {})
        on_ids = [
            did for did, st in devices_state.items()
            if str(st.get("state", "")).upper() == "ON"
        ]
        reply = (
            f"Harorat: {bed.get('temperature', '—')}°C, namlik: {bed.get('humidity', '—')}%. "
            f"Quvvat: {round(float(pwr.get('power', 0)))} W. "
            f"Yoniq qurilmalar ({len(on_ids)}): {', '.join(on_ids) if on_ids else 'yoʻq'}."
        )
        return {"reply": reply, "actions": [], "presence": None, "engine": "rules"}

    # 3. Boshqa savollar -> Ollama (lekin actions HAR DOIM [] bo'lishi shart)
    if is_q:
        return None

    # 4. Ko'p buyruqli gaplarni ajratish
    actions: list[dict[str, Any]] = []
    parts_reply: list[str] = []

    for seg in _RE_SPLIT.split(s):
        seg = seg.strip()
        if not seg:
            continue

        m_num = _RE_NUM.search(seg)
        num_val = max(0, min(100, int(m_num.group(1)))) if m_num else None
        is_off = bool(re.search(r"\b(o'chir|ochir|yop|tushir|to'xtat|off)", seg))
        is_on = bool(re.search(r"\b(yoq|och|ko'tar|kotar|on\b|qo'y|qoy)", seg))
        is_half = bool(re.search(r"\b(yarim|yarm|o'rta|orta)", seg))

        # Parda
        if "pard" in seg:
            if "yotoq" in seg:
                targets = ["curtain_bedroom"]
            elif re.search(r"mehmon|yashash|zal", seg):
                targets = ["curtain_living"]
            elif re.search(r"hamma|barcha", seg):
                targets = ["curtain_living", "curtain_bedroom"]
            else:
                targets = ["curtain_living"]
            pos = 50 if is_half else (num_val if num_val is not None else (0 if is_off else 100))
            for tid in targets:
                actions.append({"device": tid, "payload": {"position": pos}})
            verb = "yopildi" if pos == 0 else ("ochildi" if pos == 100 else f"{pos}% ga qo'yildi")
            parts_reply.append(f"Parda {verb}")
            continue

        # TV
        if re.search(r"\b(tv\b|televiz)", seg):
            if re.search(r"ovoz|baland|past|mute|sokin", seg):
                cur_v = int(devices_state.get("tv_living", {}).get("volume", 25))
                if re.search(r"mute|sokin", seg):
                    actions.append({"device": "tv_living", "payload": {"muted": True}})
                    parts_reply.append("TV ovozi o'chirildi")
                else:
                    vol = num_val if num_val is not None else max(
                        0, min(100, cur_v + (10 if re.search(r"baland|ko'tar", seg) else -10))
                    )
                    actions.append({"device": "tv_living", "payload": {"volume": vol, "muted": False}})
                    parts_reply.append(f"TV ovozi {vol}")
            elif "kanal" in seg and num_val is not None:
                actions.append({"device": "tv_living", "payload": {"channel": max(1, num_val)}})
                parts_reply.append(f"TV {num_val}-kanal")
            else:
                st = "OFF" if is_off else "ON"
                actions.append({"device": "tv_living", "payload": {"state": st}})
                parts_reply.append("Televizor " + ("yoqildi" if st == "ON" else "o'chirildi"))
            continue

        # Rozetka
        if re.search(r"rozetk|stol|kompyut|plug", seg):
            st = "OFF" if is_off else "ON"
            actions.append({"device": "plug_desk", "payload": {"state": st}})
            parts_reply.append("Ish stoli rozetkasi " + ("yoqildi" if st == "ON" else "o'chirildi"))
            continue

        # Aniq xona chiroqlari AVVAL
        if re.search(r"oshxon|oshhon|kuxn", seg):
            payload = (
                {"state": "ON", "brightness": max(1, num_val)}
                if num_val is not None
                else {"state": "OFF" if is_off else "ON"}
            )
            actions.append({"device": "sw_kitchen", "payload": payload})
            parts_reply.append(
                f"Oshxona chirog'i {num_val}%" if num_val is not None
                else ("Oshxona chirog'i yoqildi" if payload["state"] == "ON" else "Oshxona chirog'i o'chirildi")
            )
            continue

        if re.search(r"koridor|kirish|dahliz", seg):
            st = "OFF" if is_off else "ON"
            actions.append({"device": "sw_hall", "payload": {"state": st}})
            parts_reply.append("Koridor chirog'i " + ("yoqildi" if st == "ON" else "o'chirildi"))
            continue

        # Umumiy chiroq / yorug'lik OXIRIDA (HANDOFF.md qoidasi)
        if re.search(r"chiro[qg]|yorug|lampa|svet", seg):
            if re.search(r"hamma|barcha", seg):
                st = "OFF" if is_off else "ON"
                for tid in ("sw_living_main", "sw_kitchen", "sw_hall"):
                    actions.append({"device": tid, "payload": {"state": st}})
                parts_reply.append("Barcha chiroqlar " + ("yoqildi" if st == "ON" else "o'chirildi"))
            else:
                payload = (
                    {"state": "ON", "brightness": max(1, num_val)}
                    if num_val is not None
                    else {"state": "OFF" if is_off else ("ON" if is_on else "OFF")}
                )
                actions.append({"device": "sw_living_main", "payload": payload})
                parts_reply.append(
                    f"Asosiy chiroq {num_val}%" if num_val is not None
                    else ("Asosiy chiroq yoqildi" if payload["state"] == "ON" else "Asosiy chiroq o'chirildi")
                )

    if not actions:
        return None
    return {
        "reply": "; ".join(parts_reply) + ".",
        "actions": actions,
        "presence": None,
        "engine": "rules",
    }


def parse_model_json(raw: str) -> dict[str, Any]:
    """num_predict da uzilib qolgan Ollama JSON javobini xavfsiz tiklaydi."""
    text = (raw or "").strip()
    if not text:
        return {"reply": "Tushunmadim, qaytadan yozing.", "actions": []}
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        start = text.find("{")
        if start == -1:
            return {"reply": text[:240], "actions": []}
        frag = text[start:]
        if frag.count('"') % 2 == 1:
            frag += '"'
        frag += "]" * max(0, frag.count("[") - frag.count("]"))
        frag += "}" * max(0, frag.count("{") - frag.count("}"))
        try:
            data = json.loads(frag)
            if isinstance(data, dict):
                return data
        except json.JSONDecodeError:
            pass
        return {"reply": "Model javobini o'qib bo'lmadi.", "actions": []}
