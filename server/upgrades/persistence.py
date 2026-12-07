"""
«Aqilli Uy» — SQLite persistensiya moduli (tashqi kutubxonasiz, stdlib sqlite3).
Server qayta ishga tushganda qurilmalar holati, rejim, jurnal va sparkline
tarixi yo'qolib ketmasligini ta'minlaydi.

Joylashuvi: server/app/persistence.py
"""

from __future__ import annotations

import json
import sqlite3
import threading
import time
from pathlib import Path
from typing import Any


class StateDB:
    """Thread-safe va WAL rejimli yengil SQLite xotira."""

    def __init__(self, db_path: str | Path = "data/smarthome.db") -> None:
        self.path = Path(db_path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._lock = threading.Lock()
        self._conn = sqlite3.connect(str(self.path), check_same_thread=False)
        self._conn.execute("PRAGMA journal_mode=WAL;")
        self._conn.execute("PRAGMA synchronous=NORMAL;")
        self._init_schema()

    def _init_schema(self) -> None:
        with self._lock, self._conn:
            self._conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS meta (
                    key   TEXT PRIMARY KEY,
                    value TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS device_state (
                    device_id  TEXT PRIMARY KEY,
                    state_json TEXT NOT NULL,
                    updated_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS events (
                    id         INTEGER PRIMARY KEY AUTOINCREMENT,
                    ts         TEXT NOT NULL,
                    category   TEXT NOT NULL,
                    text       TEXT NOT NULL,
                    created_at REAL NOT NULL
                );
                CREATE TABLE IF NOT EXISTS history (
                    id         INTEGER PRIMARY KEY AUTOINCREMENT,
                    metric     TEXT NOT NULL,
                    val        REAL NOT NULL,
                    created_at REAL NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_history_metric_time
                    ON history(metric, created_at DESC);
                """
            )

    def get_meta(self, key: str, default: str | None = None) -> str | None:
        with self._lock:
            row = self._conn.execute(
                "SELECT value FROM meta WHERE key = ?", (key,)
            ).fetchone()
            return row[0] if row else default

    def set_meta(self, key: str, value: str) -> None:
        with self._lock, self._conn:
            self._conn.execute(
                "INSERT INTO meta(key, value) VALUES(?, ?) "
                "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                (key, str(value)),
            )

    def load_device_states(self) -> dict[str, dict[str, Any]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT device_id, state_json FROM device_state"
            ).fetchall()
        out: dict[str, dict[str, Any]] = {}
        for dev_id, raw in rows:
            try:
                out[dev_id] = json.loads(raw)
            except json.JSONDecodeError:
                continue
        return out

    def save_device_state(self, device_id: str, state: dict[str, Any]) -> None:
        raw = json.dumps(state, ensure_ascii=False)
        now = time.time()
        with self._lock, self._conn:
            self._conn.execute(
                "INSERT INTO device_state(device_id, state_json, updated_at) VALUES(?, ?, ?) "
                "ON CONFLICT(device_id) DO UPDATE SET "
                "state_json = excluded.state_json, updated_at = excluded.updated_at",
                (device_id, raw, now),
            )

    def add_event(self, ts: str, category: str, text: str, keep: int = 300) -> None:
        now = time.time()
        with self._lock, self._conn:
            self._conn.execute(
                "INSERT INTO events(ts, category, text, created_at) VALUES(?, ?, ?, ?)",
                (ts, category, text, now),
            )
            self._conn.execute(
                "DELETE FROM events WHERE id NOT IN "
                "(SELECT id FROM events ORDER BY id DESC LIMIT ?)",
                (keep,),
            )

    def load_events(self, limit: int = 60) -> list[dict[str, str]]:
        with self._lock:
            rows = self._conn.execute(
                "SELECT ts, category, text FROM events ORDER BY id DESC LIMIT ?",
                (limit,),
            ).fetchall()
        return [{"ts": r[0], "category": r[1], "text": r[2]} for r in rows]

    def append_history(self, metric: str, val: float, max_age_sec: int = 86400) -> None:
        now = time.time()
        with self._lock, self._conn:
            self._conn.execute(
                "INSERT INTO history(metric, val, created_at) VALUES(?, ?, ?)",
                (metric, float(val), now),
            )
            self._conn.execute(
                "DELETE FROM history WHERE metric = ? AND created_at < ?",
                (metric, now - max_age_sec),
            )

    def load_history(self, limit_per_metric: int = 24) -> dict[str, list[float]]:
        with self._lock:
            metrics = [
                r[0]
                for r in self._conn.execute(
                    "SELECT DISTINCT metric FROM history"
                ).fetchall()
            ]
            result: dict[str, list[float]] = {}
            for m in metrics:
                rows = self._conn.execute(
                    "SELECT val FROM history WHERE metric = ? "
                    "ORDER BY id DESC LIMIT ?",
                    (m, limit_per_metric),
                ).fetchall()
                result[m] = [round(r[0], 2) for r in reversed(rows)]
            return result

    def close(self) -> None:
        with self._lock:
            self._conn.close()
