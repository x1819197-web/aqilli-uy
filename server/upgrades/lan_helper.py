"""
«Aqilli Uy» — Telefondan Wi-Fi (LAN) orqali ulanish yordamchisi.
Windows server 127.0.0.1 o'rniga 0.0.0.0 da ishga tushirilganda telefon uchun
aniq URL'ni konsolga chiqaradi va ixtiyoriy LAN PIN himoyasini beradi.

Joylashuvi: server/app/lan_helper.py
"""

from __future__ import annotations

import hmac
import os
import socket


def get_lan_ip() -> str:
    """PC ning faol Wi-Fi / Ethernet lokal IP manzilini aniqlaydi."""
    sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        sock.connect(("8.8.8.8", 80))
        return sock.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        sock.close()


def print_startup_banner(port: int = 8777) -> None:
    ip = get_lan_ip()
    print("=" * 56)
    print("  «Aqilli Uy» Zigbee Smart Home server ishga tushdi")
    print(f"  Kompyuter:  http://127.0.0.1:{port}")
    print(f"  Telefon:    http://{ip}:{port}   (bir Wi-Fi tarmoqda)")
    pin = os.environ.get("AQILLI_UY_PIN", "").strip()
    if pin:
        print("  Xavfsizlik: LAN PIN faol (AQILLI_UY_PIN)")
    else:
        print("  Eslatma:    PIN qo'yish uchun AQILLI_UY_PIN=1234 o'rnating")
    print("=" * 56)


def verify_pin(provided: str | None) -> bool:
    """Agar AQILLI_UY_PIN o'rnatilgan bo'lsa, doimiy vaqtda tekshiradi."""
    expected = os.environ.get("AQILLI_UY_PIN", "").strip()
    if not expected:
        return True
    if not provided:
        return False
    return hmac.compare_digest(provided.strip(), expected)
