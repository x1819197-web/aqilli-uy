'use strict';

/* ==========================================================================
   AQILLI UY 3.0 — Vanilla ES2022 Frontend (FastAPI REST + WS /ws + Demo)
   Nol build, F5 yangilash, 10 ta real Zigbee qurilma, o'zbekcha UI + AI
   ========================================================================== */

(function () {
  /* Barcha optimallashtirilgan 3D va interyer WebP resurslari */
  const ASSETS = {
    house: 'assets/house_3d.webp',
    aiOrb: 'assets/ai_orb.webp',
    sunOrb: 'assets/sun_orb.webp',
    bulb: 'assets/dev_bulb.webp',
    thermostat: 'assets/dev_thermostat.webp',
    plug: 'assets/dev_plug.webp',
    sensor: 'assets/dev_sensor.webp',
    tv: 'assets/dev_tv.webp',
    room_living: 'assets/room_living.webp',
    room_bedroom: 'assets/room_bedroom.webp',
    room_kitchen: 'assets/room_kitchen.webp',
    room_hall: 'assets/room_hall.webp',
    room_study: 'assets/room_study.webp',
  };

  const ROOM_META = {
    living: { name: 'Yashash xonasi', short: 'Zal', img: ASSETS.room_living, hint: 'Asosiy zal' },
    bedroom: { name: 'Yotoqxona', short: 'Yotoqxona', img: ASSETS.room_bedroom, hint: '2-qavat' },
    kitchen: { name: 'Oshxona', short: 'Oshxona', img: ASSETS.room_kitchen, hint: '1-qavat' },
    hall: { name: 'Koridor', short: 'Koridor', img: ASSETS.room_hall, hint: 'Kirish qismi' },
    study: { name: 'Ish xonasi', short: 'Ish xonasi', img: ASSETS.room_study, hint: '2-qavat loft' },
  };

  const PRESENCE_META = {
    home: { label: 'Uyda', sub: 'Barcha tizim faol' },
    away: { label: 'Tashqarida', sub: "Qo'riqlash yoqilgan" },
    night: { label: 'Tunda', sub: 'Tinch tungi rejim' },
  };

  const SCENES = [
    {
      id: 'night',
      title: 'Uyqu rejimi',
      desc: "Chiroqlar o'chadi, pardalar yopiladi, TV o'chadi",
      tone: 'tone-violet',
      icon: '☾',
    },
    {
      id: 'home_welcome',
      title: 'Uyga qaytish',
      desc: "Uyda rejimi, zal chirog'i 78%, parda 72%",
      tone: 'tone-gold',
      icon: '⌂',
    },
    {
      id: 'away_guard',
      title: 'Ishdan ketish',
      desc: "Tashqarida rejimi, barcha qurilmalar o'chadi, qo'riqlash",
      tone: 'tone-emerald',
      icon: '◈',
    },
    {
      id: 'cinema',
      title: 'Kino rejimi',
      desc: "Parda 10%, zal chirog'i 22% (2400K), TV YouTube",
      tone: 'tone-blue',
      icon: '▶',
    },
    {
      id: 'morning',
      title: "Tonggi uyg'onish",
      desc: 'Pardalar 100% ochiladi, oshxona chirog‘i 85% (4200K)',
      tone: 'tone-amber',
      icon: '☀',
    },
  ];

  const LIGHT_SWATCHES = [
    { name: 'Sham', kelvin: 2200, color: '#ff9d3b' },
    { name: 'Iliq', kelvin: 2700, color: '#ffc96b' },
    { name: "Uyg'un", kelvin: 3200, color: '#ffe3a3' },
    { name: 'Neytral', kelvin: 4000, color: '#fff4dc' },
    { name: 'Kunduzgi', kelvin: 5200, color: '#e6f2ff' },
    { name: 'Salqin', kelvin: 6500, color: '#bfdfff' },
  ];

  const THEMES = ['gold', 'blue', 'light'];
  const THEME_LABELS = { gold: 'Oltin Tun', blue: 'Moviy Tun', light: 'Sopol Tong' };
  const THEME_COLORS = { gold: '#050605', blue: '#03060c', light: '#ebede8' };

  const STATS_DATA = {
    day: {
      title: 'Bugungi sarf',
      total: 4.86,
      trend: "↓ 14% kechagidan",
      labels: ['00', '04', '08', '12', '16', '20', '23'],
      values: [0.35, 0.28, 0.72, 0.64, 0.88, 1.34, 0.65],
    },
    week: {
      title: 'Haftalik sarf',
      total: 31.4,
      trend: "↓ 18% o'tgan haftadan",
      labels: ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'],
      values: [4.6, 3.8, 4.9, 4.2, 5.4, 4.7, 3.8],
    },
    month: {
      title: 'Oylik sarf',
      total: 142.8,
      trend: "↓ 11% o'tgan oydan",
      labels: ['1-h', '2-h', '3-h', '4-h'],
      values: [38.2, 34.6, 36.1, 33.9],
    },
    year: {
      title: 'Yillik sarf',
      total: 1680,
      trend: "↓ 9% o'tgan yildan",
      labels: ['Qish', 'Bahor', 'Yoz', 'Kuz'],
      values: [480, 340, 510, 350],
    },
  };

  /* 10 ta real HANDOFF.md Zigbee qurilmalari (oflayn demo uchun) */
  function createDefaultDevices() {
    return [
      {
        id: 'curtain_living', name: 'Mehmonxona pardasi', room: 'living', type: 'cover',
        role: 'router', parent: 'coordinator', model: 'Aqara ZNCLBL01LM',
        state: { position: 72, state: 'OPEN', running: false, linkquality: 214 },
      },
      {
        id: 'curtain_bedroom', name: 'Yotoqxona pardasi', room: 'bedroom', type: 'cover',
        role: 'router', parent: 'sw_living_main', model: 'Tuya TS0601_cover',
        state: { position: 35, state: 'OPEN', running: false, linkquality: 186 },
      },
      {
        id: 'sw_living_main', name: 'Asosiy chiroq', room: 'living', type: 'light',
        role: 'router', parent: 'coordinator', model: 'Aqara T1 LED Dimmer',
        state: { state: 'ON', brightness: 78, color_temp: 3200, linkquality: 242 },
      },
      {
        id: 'sw_kitchen', name: "Oshxona chirog'i", room: 'kitchen', type: 'light',
        role: 'router', parent: 'coordinator', model: 'Sonoff ZBMINI-L2',
        state: { state: 'ON', brightness: 64, color_temp: 4000, linkquality: 198 },
      },
      {
        id: 'sw_hall', name: "Koridor chirog'i", room: 'hall', type: 'light',
        role: 'router', parent: 'sw_living_main', model: 'Aqara QBKG38LM',
        state: { state: 'OFF', brightness: 80, color_temp: 3600, linkquality: 175 },
      },
      {
        id: 'plug_desk', name: 'Ish stoli rozetkasi', room: 'study', type: 'plug',
        role: 'router', parent: 'sw_living_main', model: 'Tuya TS011F_plug',
        state: { state: 'ON', power: 128.4, energy_today: 1.84, voltage: 223, linkquality: 205 },
      },
      {
        id: 'tv_living', name: 'Televizor', room: 'living', type: 'tv',
        role: 'ir', parent: 'sw_living_main', model: 'Tuya ZS06 IR Bridge',
        state: { state: 'ON', source: 'YouTube', volume: 28, channel: 5, mute: false, linkquality: 210 },
      },
      {
        id: 'sensor_bedroom', name: 'Iqlim sensori', room: 'bedroom', type: 'sensor',
        role: 'end', parent: 'curtain_bedroom', model: 'Aqara WSDCGQ11LM',
        state: { temperature: 22.4, humidity: 48, battery: 92, linkquality: 164 },
      },
      {
        id: 'motion_hall', name: 'Harakat sensori', room: 'hall', type: 'sensor',
        role: 'end', parent: 'sw_hall', model: 'Aqara RTCGQ11LM',
        state: { occupancy: false, illuminance: 145, battery: 87, linkquality: 178 },
      },
      {
        id: 'sensor_power', name: 'Quvvat hisoblagich', room: 'hall', type: 'sensor',
        role: 'router', parent: 'coordinator', model: 'Tuya PJ-1203A Clamp',
        state: { power: 342, energy_today: 4.86, voltage: 222, linkquality: 238 },
      },
    ];
  }

  /* Ilova holati */
  const app = {
    devices: createDefaultDevices(),
    byId: {},
    presence: 'home',
    tab: 'home',
    roomsView: 'list',
    secView: 'shield',
    selectedRoom: 'living',
    statsPeriod: 'day',
    logCat: 'all',
    theme: 'gold',
    tts: true,
    alertActive: false,
    alertText: '',
    unreadLog: 0,
    deckIndex: 0,
    permitSec: 0,
    permitTimer: null,
    mode: 'connecting', /* 'live' | 'demo' | 'connecting' */
    ws: null,
    wsRetry: 1000,
    wsPing: null,
    demoTimer: null,
    activeSheet: null,
    sliderTimers: {},
    report: {
      summary: 'Bugungi sarf 4.86 kWh, joriy yuklama 342 W. Yotoqxona 22.4°C / 48%. 6/10 qurilma faol.',
      tip: "Tavsiya: Kechki 18:15 da pardalarni yopib, asosiy chiroqni 60% da ushlash elektrni ~14% tejaydi.",
    },
    events: [
      { id: 1, category: 'sensor', message: 'Tizim ishga tushdi · 10/10 Zigbee tugun aloqada', ts: '18:02' },
      { id: 2, category: 'command', message: 'Mehmonxona pardasi 72% holatga o‘rnatildi', ts: '18:05' },
      { id: 3, category: 'ai', message: 'AI (rules, 0ms): «uyda rejimi» → home', ts: '18:09' },
      { id: 4, category: 'sensor', message: 'Yotoqxona iqlimi: 22.4°C, namlik 48%', ts: '18:14' },
    ],
    messages: [
      {
        role: 'bot',
        engine: 'rules',
        ms: 0,
        text: "Salom! Men Aqilli Uy gibrid AI yordamchisiman. Oddiy buyruqlar 0 ms da, savollar esa lokal Ollama (qwen2.5:3b) orqali ishlaydi. Lotin yoki kirillda yozing.",
      },
    ],
    recognition: null,
    voiceListening: false,
  };

  function rebuildIndex() {
    app.byId = {};
    for (let i = 0; i < app.devices.length; i += 1) {
      normalizeDeviceState(app.devices[i]);
      app.byId[app.devices[i].id] = app.devices[i];
    }
  }

  /* 0-254 Zigbee2MQTT brightness ni 0-100% ga avtomatik moslash */
  function normalizeDeviceState(dev) {
    if (!dev || !dev.state) return;
    if (dev.type === 'light' && typeof dev.state.brightness === 'number') {
      if (dev.state.brightness > 100) {
        dev.state.brightness = Math.round((dev.state.brightness / 254) * 100);
      }
      dev.state.brightness = clamp(Math.round(dev.state.brightness), 0, 100);
    }
    if (dev.type === 'cover' && typeof dev.state.position === 'number') {
      dev.state.position = clamp(Math.round(dev.state.position), 0, 100);
    }
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function nowTime() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return hh + ':' + mm;
  }

  function isDeviceActive(dev) {
    if (!dev || !dev.state) return false;
    if (dev.type === 'cover') return Number(dev.state.position || 0) > 0;
    if (dev.id === 'motion_hall') return Boolean(dev.state.occupancy);
    if (dev.type === 'sensor') return true;
    return String(dev.state.state || '').toUpperCase() === 'ON';
  }

  function activeCount() {
    let cnt = 0;
    for (let i = 0; i < app.devices.length; i += 1) {
      const d = app.devices[i];
      if (d.type === 'cover' && Number(d.state.position || 0) > 0) cnt += 1;
      else if (String(d.state.state || '').toUpperCase() === 'ON') cnt += 1;
    }
    return cnt;
  }

  function roomDevices(roomKey) {
    return app.devices.filter(function (d) { return d.room === roomKey; });
  }

  function roomActiveState(roomKey) {
    const list = roomDevices(roomKey);
    let ctrl = 0;
    let on = 0;
    for (let i = 0; i < list.length; i += 1) {
      const d = list[i];
      if (d.type === 'light' || d.type === 'plug' || d.type === 'tv' || d.type === 'cover') {
        ctrl += 1;
        if (isDeviceActive(d)) on += 1;
      }
    }
    return { total: list.length, ctrl: ctrl, on: on, anyOn: on > 0 };
  }

  /* Toast xabar */
  function toast(msg) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    stack.appendChild(el);
    window.setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      el.style.transition = 'opacity 0.2s, transform 0.2s';
      window.setTimeout(function () { el.remove(); }, 220);
    }, 2400);
  }

  /* O'zbekcha TTS ovozli javob */
  function speakUz(text) {
    if (!app.tts || !text || typeof window.speechSynthesis === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = 'uz-UZ';
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch (_e) {
      /* Sandbox iframe ichida SpeechSynthesis cheklangan bo'lishi mumkin */
    }
  }

  /* Mavzu boshqaruvi (gold | blue | light) */
  function setTheme(themeName, silent) {
    if (THEMES.indexOf(themeName) === -1) themeName = 'gold';
    app.theme = themeName;
    document.body.setAttribute('data-theme', themeName);
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', THEME_COLORS[themeName]);
    try { window.localStorage.setItem('aq_theme', themeName); } catch (_e) {}
    if (!silent) toast('Mavzu: ' + THEME_LABELS[themeName]);
    if (app.activeSheet && app.activeSheet.kind === 'settings') renderSettingsSheet();
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ aqThemeChanged: themeName }, '*');
      }
    } catch (_e) {}
  }

  function cycleTheme() {
    const idx = THEMES.indexOf(app.theme);
    setTheme(THEMES[(idx + 1) % THEMES.length]);
  }

  /* Tab almashtirish */
  function setTab(tabName) {
    const valid = ['home', 'rooms', 'stats', 'ai', 'security'];
    if (tabName === 'devices') tabName = 'home';
    if (tabName === 'mesh') { tabName = 'security'; setSecView('mesh'); }
    if (tabName === 'log') { tabName = 'security'; setSecView('log'); }
    if (valid.indexOf(tabName) === -1) tabName = 'home';
    app.tab = tabName;
    document.body.setAttribute('data-tab', tabName);

    document.querySelectorAll('[data-tab-go]').forEach(function (el) {
      const target = el.getAttribute('data-tab-go');
      el.classList.toggle('is-active', target === tabName);
    });

    if (tabName === 'security' && app.secView === 'log') {
      app.unreadLog = 0;
      updateBellBadge();
    }
    if (tabName === 'stats') renderStats();
    if (tabName === 'security') renderSecurity();
    if (tabName === 'rooms') renderRoomsTab();
    if (tabName === 'ai') renderAiTab();
  }

  function setRoomsView(view) {
    app.roomsView = view === 'scenes' ? 'scenes' : 'list';
    document.querySelectorAll('[data-rooms-view]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-rooms-view') === app.roomsView);
    });
    const lw = document.getElementById('rooms-list-wrap');
    const sw = document.getElementById('rooms-scenes-wrap');
    if (lw) lw.hidden = app.roomsView !== 'list';
    if (sw) sw.hidden = app.roomsView !== 'scenes';
    renderRoomsTab();
  }

  function setSecView(view) {
    if (['shield', 'mesh', 'log'].indexOf(view) === -1) view = 'shield';
    app.secView = view;
    document.querySelectorAll('[data-sec-view]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-sec-view') === view);
    });
    const sh = document.getElementById('sec-shield-wrap');
    const ms = document.getElementById('sec-mesh-wrap');
    const lg = document.getElementById('sec-log-wrap');
    if (sh) sh.hidden = view !== 'shield';
    if (ms) ms.hidden = view !== 'mesh';
    if (lg) lg.hidden = view !== 'log';
    if (view === 'log') {
      app.unreadLog = 0;
      updateBellBadge();
    }
    renderSecurity();
  }

  function selectRoom(roomKey) {
    if (!ROOM_META[roomKey]) return;
    app.selectedRoom = roomKey;
    renderVillaPins();
    renderAsideRoom();
    if (app.tab === 'rooms') renderRoomsTab();
  }

  /* ========================================================================
     WebSocket / REST + Oflayn Demo Dvigatel
     ======================================================================== */
  function shouldForceDemo() {
    if (window.location.search.indexOf('ws=1') !== -1) return false;
    const proto = window.location.protocol;
    if (proto === 'file:' || proto === 'about:' || proto === 'data:' || proto === 'blob:') return true;
    if (window.location.search.indexOf('demo=1') !== -1) return true;
    const host = (window.location.hostname || '').toLowerCase();
    if (
      host.endsWith('.github.io') ||
      host.endsWith('.pages.dev') ||
      host.endsWith('.netlify.app') ||
      host.endsWith('.vercel.app')
    ) {
      return true;
    }
    return false;
  }

  function setConnStatus(mode) {
    app.mode = mode;
    const pill = document.getElementById('conn-pill');
    const lbl = document.getElementById('conn-label');
    if (!pill || !lbl) return;
    pill.classList.remove('is-live', 'is-demo');
    if (mode === 'live') {
      pill.classList.add('is-live');
      lbl.textContent = 'Jonli';
    } else if (mode === 'demo') {
      pill.classList.add('is-demo');
      lbl.textContent = 'Demo';
    } else {
      lbl.textContent = 'Ulanmoqda';
    }
  }

  function startDemoFallback() {
    if (app.mode === 'live') return;
    setConnStatus('demo');
    if (app.demoTimer) return;
    app.demoTimer = window.setInterval(function () {
      if (app.mode === 'live') return;
      recalcDemoPower(Math.round((Math.random() - 0.5) * 12));
      renderHeaderAndHud();
      if (app.tab === 'stats') renderStats();
    }, 6500);
  }

  function connectWS() {
    if (shouldForceDemo()) {
      startDemoFallback();
      return;
    }
    setConnStatus('connecting');
    const fallbackTimer = window.setTimeout(function () {
      if (app.mode !== 'live') startDemoFallback();
    }, 2400);

    try {
      const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = wsProto + '//' + window.location.host + '/ws';
      const ws = new WebSocket(url);
      app.ws = ws;

      ws.onopen = function () {
        window.clearTimeout(fallbackTimer);
        app.wsRetry = 1000;
        setConnStatus('live');
        if (app.wsPing) window.clearInterval(app.wsPing);
        app.wsPing = window.setInterval(function () {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send('{"type":"ping"}');
          }
        }, 25000);
      };

      ws.onmessage = function (ev) {
        let data;
        try { data = JSON.parse(ev.data); } catch (_e) { return; }
        handleServerMessage(data);
      };

      ws.onclose = function () {
        if (app.wsPing) { window.clearInterval(app.wsPing); app.wsPing = null; }
        if (app.mode === 'live') setConnStatus('connecting');
        else startDemoFallback();
        const wait = app.wsRetry;
        app.wsRetry = Math.min(8000, app.wsRetry * 2);
        window.setTimeout(connectWS, wait);
      };

      ws.onerror = function () {
        /* onclose qayta ulanishni boshqaradi */
      };
    } catch (_e) {
      window.clearTimeout(fallbackTimer);
      startDemoFallback();
    }
  }

  function wsSend(obj) {
    if (app.ws && app.ws.readyState === WebSocket.OPEN) {
      app.ws.send(JSON.stringify(obj));
      return true;
    }
    return false;
  }

  function handleServerMessage(data) {
    const t = data.type;
    if (t === 'pong') return;
    if (t === 'snapshot') {
      if (Array.isArray(data.devices) && data.devices.length) {
        app.devices = data.devices;
        rebuildIndex();
      }
      if (data.presence) app.presence = data.presence;
      if (Array.isArray(data.events) && data.events.length) {
        app.events = data.events.map(normalizeEvent);
      }
      if (typeof data.permit_join === 'number' && data.permit_join > 0) {
        startPermitCountdown(data.permit_join);
      }
      document.body.setAttribute('data-presence', app.presence);
      renderAll();
      return;
    }
    if (t === 'state' && data.device && app.byId[data.device]) {
      Object.assign(app.byId[data.device].state, data.state || {});
      normalizeDeviceState(app.byId[data.device]);
      if (data.device === 'motion_hall' && app.byId.motion_hall.state.occupancy && app.presence === 'away') {
        triggerAlert('Diqqat! Koridorda harakat aniqlandi (Tashqarida rejimi).');
      }
      renderAll();
      refreshActiveSheet(data.device);
      return;
    }
    if (t === 'presence' && data.mode) {
      app.presence = data.mode;
      document.body.setAttribute('data-presence', app.presence);
      if (app.presence !== 'away' && app.alertActive) clearAlert(true);
      renderAll();
      return;
    }
    if (t === 'event' && data.event) {
      pushEvent(normalizeEvent(data.event));
      return;
    }
    if (t === 'voice' && data.text) {
      speakUz(data.text);
      return;
    }
    if (t === 'chat_result') {
      removeTypingIndicator();
      pushBotMessage(data);
      return;
    }
    if (t === 'report') {
      app.report = {
        summary: data.summary || app.report.summary,
        tip: data.tip || app.report.tip,
      };
      renderAiDeck();
      renderAsideWeather();
      if (app.tab === 'stats') renderStats();
      toast('AI hisobot yangilandi');
      return;
    }
    if (t === 'permit_join') {
      startPermitCountdown(Number(data.seconds || 0));
    }
  }

  function normalizeEvent(ev) {
    let ts = ev.ts || ev.time || nowTime();
    if (typeof ts === 'string' && ts.length > 5 && ts.indexOf('T') !== -1) {
      ts = ts.slice(11, 16);
    } else if (typeof ts === 'string' && ts.length > 8) {
      ts = ts.slice(0, 5);
    }
    return {
      id: ev.id || Date.now() + Math.random(),
      category: ev.category || ev.cat || 'command',
      message: ev.message || ev.msg || ev.text || '',
      ts: ts,
    };
  }

  function pushEvent(ev) {
    app.events.unshift(ev);
    if (app.events.length > 80) app.events.length = 80;
    if (!(app.tab === 'security' && app.secView === 'log')) {
      app.unreadLog += 1;
      updateBellBadge();
    }
    if (ev.category === 'alert') {
      triggerAlert(ev.message);
    }
    const cnt = document.getElementById('log-count');
    if (cnt) cnt.textContent = String(app.events.length);
    if (app.tab === 'security' && app.secView === 'log') renderLogList();
  }

  function updateBellBadge() {
    const b = document.getElementById('bell-badge');
    if (!b) return;
    if (app.unreadLog > 0) {
      b.hidden = false;
      b.textContent = app.unreadLog > 9 ? '9+' : String(app.unreadLog);
    } else {
      b.hidden = true;
    }
  }

  function triggerAlert(text) {
    app.alertActive = true;
    app.alertText = text || 'Koridorda harakat aniqlandi!';
    document.body.classList.add('has-alert');
    renderBanner();
    renderVillaPins();
    renderProductGrid();
    if (app.tab === 'security') renderSecurity();
  }

  function clearAlert(silent) {
    app.alertActive = false;
    app.alertText = '';
    document.body.classList.remove('has-alert');
    if (app.byId.motion_hall) app.byId.motion_hall.state.occupancy = false;
    if (!silent) toast('Ogohlantirish tasdiqlandi');
    renderAll();
  }

  /* Buyruq yuborish (Live WS / Demo local) */
  function sendCommand(deviceId, payload, quiet) {
    const dev = app.byId[deviceId];
    if (!dev) return;

    /* Optimistik UI yangilash */
    Object.assign(dev.state, payload);
    if (dev.type === 'cover' && typeof payload.position === 'number') {
      dev.state.state = payload.position > 0 ? 'OPEN' : 'CLOSE';
    }
    normalizeDeviceState(dev);

    if (wsSend({ type: 'command', device: deviceId, payload: payload })) {
      renderAll();
      refreshActiveSheet(deviceId);
      return;
    }

    /* Demo rejimi */
    recalcDemoPower(0);
    if (!quiet) {
      const desc = formatCmdEvent(dev, payload);
      pushEvent({ id: Date.now(), category: 'command', message: desc, ts: nowTime() });
    }
    renderAll();
    refreshActiveSheet(deviceId);
  }

  function formatCmdEvent(dev, payload) {
    if (dev.type === 'cover' && typeof payload.position === 'number') {
      return dev.name + ' → ' + payload.position + '%';
    }
    if (payload.state === 'ON' || payload.state === 'OFF') {
      return dev.name + ' → ' + (payload.state === 'ON' ? 'yoqildi' : "o'chirildi");
    }
    if (typeof payload.brightness === 'number') {
      return dev.name + ' yorqinligi → ' + payload.brightness + '%';
    }
    if (typeof payload.color_temp === 'number') {
      return dev.name + ' harorati → ' + payload.color_temp + 'K';
    }
    if (typeof payload.volume === 'number') {
      return dev.name + ' ovozi → ' + payload.volume;
    }
    if (payload.source) return dev.name + ' manbasi → ' + payload.source;
    if (typeof payload.channel === 'number') return dev.name + ' kanali → ' + payload.channel;
    return dev.name + ' yangilandi';
  }

  function recalcDemoPower(jitter) {
    let w = 48; /* bazaviy fon iste'moli */
    const l1 = app.byId.sw_living_main;
    const l2 = app.byId.sw_kitchen;
    const l3 = app.byId.sw_hall;
    const plug = app.byId.plug_desk;
    const tv = app.byId.tv_living;
    if (l1 && l1.state.state === 'ON') w += Math.round(45 * (l1.state.brightness || 80) / 100);
    if (l2 && l2.state.state === 'ON') w += Math.round(32 * (l2.state.brightness || 65) / 100);
    if (l3 && l3.state.state === 'ON') w += 18;
    if (plug) {
      const pw = plug.state.state === 'ON' ? Math.max(82, 128 + jitter * 0.4) : 0;
      plug.state.power = Math.round(pw * 10) / 10;
      w += Math.round(plug.state.power);
    }
    if (tv && tv.state.state === 'ON') w += 94;
    w = Math.max(32, w + jitter);
    if (app.byId.sensor_power) {
      app.byId.sensor_power.state.power = w;
    }
  }

  function setPresence(mode) {
    if (!PRESENCE_META[mode]) return;
    app.presence = mode;
    document.body.setAttribute('data-presence', mode);

    if (wsSend({ type: 'presence', mode: mode })) {
      toast('Rejim: ' + PRESENCE_META[mode].label);
      renderAll();
      return;
    }

    /* Demo rejimi avtomatik amallari */
    if (mode === 'away') {
      ['sw_living_main', 'sw_kitchen', 'sw_hall', 'tv_living', 'plug_desk'].forEach(function (id) {
        if (app.byId[id]) app.byId[id].state.state = 'OFF';
      });
      if (app.byId.curtain_living) { app.byId.curtain_living.state.position = 0; app.byId.curtain_living.state.state = 'CLOSE'; }
      if (app.byId.curtain_bedroom) { app.byId.curtain_bedroom.state.position = 0; app.byId.curtain_bedroom.state.state = 'CLOSE'; }
      speakUz("Tashqarida rejimi yoqildi. Qo'riqlash faol.");
    } else if (mode === 'night') {
      ['sw_living_main', 'sw_kitchen', 'sw_hall', 'tv_living'].forEach(function (id) {
        if (app.byId[id]) app.byId[id].state.state = 'OFF';
      });
      if (app.byId.curtain_living) { app.byId.curtain_living.state.position = 0; app.byId.curtain_living.state.state = 'CLOSE'; }
      if (app.byId.curtain_bedroom) { app.byId.curtain_bedroom.state.position = 0; app.byId.curtain_bedroom.state.state = 'CLOSE'; }
      speakUz('Tungi rejim yoqildi. Xayrli tun!');
    } else {
      clearAlert(true);
      if (app.byId.sw_living_main) { app.byId.sw_living_main.state.state = 'ON'; app.byId.sw_living_main.state.brightness = 78; }
      if (app.byId.curtain_living) { app.byId.curtain_living.state.position = 72; app.byId.curtain_living.state.state = 'OPEN'; }
      speakUz('Xush kelibsiz! Uyda rejimi yoqildi.');
    }
    recalcDemoPower(0);
    pushEvent({ id: Date.now(), category: 'command', message: 'Rejim o‘zgartirildi → ' + PRESENCE_META[mode].label, ts: nowTime() });
    toast('Rejim: ' + PRESENCE_META[mode].label);
    renderAll();
  }

  function runScene(sceneId) {
    if (sceneId === 'cinema') {
      sendCommand('curtain_living', { position: 10 }, true);
      sendCommand('sw_living_main', { state: 'ON', brightness: 22, color_temp: 2400 }, true);
      sendCommand('sw_kitchen', { state: 'OFF' }, true);
      sendCommand('tv_living', { state: 'ON', source: 'YouTube', volume: 38 }, true);
      pushEvent({ id: Date.now(), category: 'command', message: 'Ssenariy: Kino rejimi ishga tushdi', ts: nowTime() });
      toast('Kino rejimi yoqildi');
      speakUz('Kino rejimi yoqildi. Maroqli tomosha!');
    } else if (sceneId === 'night') {
      setPresence('night');
    } else if (sceneId === 'away_guard') {
      setPresence('away');
    } else if (sceneId === 'home_welcome') {
      setPresence('home');
      sendCommand('plug_desk', { state: 'ON' }, true);
    } else if (sceneId === 'morning') {
      setPresence('home');
      sendCommand('curtain_living', { position: 100 }, true);
      sendCommand('curtain_bedroom', { position: 100 }, true);
      sendCommand('sw_kitchen', { state: 'ON', brightness: 85, color_temp: 4200 }, true);
      pushEvent({ id: Date.now(), category: 'command', message: "Ssenariy: Tonggi uyg'onish", ts: nowTime() });
      toast("Tonggi uyg'onish yoqildi");
    } else if (sceneId === 'open_curtains') {
      sendCommand('curtain_living', { position: 100 }, true);
      sendCommand('curtain_bedroom', { position: 100 }, true);
      toast('Barcha pardalar ochildi');
    } else if (sceneId === 'all_lights_off') {
      sendCommand('sw_living_main', { state: 'OFF' }, true);
      sendCommand('sw_kitchen', { state: 'OFF' }, true);
      sendCommand('sw_hall', { state: 'OFF' }, true);
      toast("Barcha chiroqlar o'chirildi");
    }
  }

  function toggleRoomMaster(roomKey, turnOn) {
    const list = roomDevices(roomKey);
    list.forEach(function (d) {
      if (d.type === 'light' || d.type === 'plug' || d.type === 'tv') {
        sendCommand(d.id, { state: turnOn ? 'ON' : 'OFF' }, true);
      } else if (d.type === 'cover') {
        sendCommand(d.id, { position: turnOn ? 75 : 0 }, true);
      }
    });
    const rname = ROOM_META[roomKey] ? ROOM_META[roomKey].name : roomKey;
    pushEvent({
      id: Date.now(),
      category: 'command',
      message: rname + ' → ' + (turnOn ? 'yoqildi' : "o'chirildi"),
      ts: nowTime(),
    });
    toast(rname + ': ' + (turnOn ? 'yoqildi' : "o'chirildi"));
  }

  function triggerMotionTest() {
    if (app.alertActive) {
      clearAlert(false);
      return;
    }
    if (app.presence !== 'away') {
      setPresence('away');
    }
    if (app.mode === 'live') {
      wsSend({ type: 'command', device: 'motion_hall', payload: { occupancy: true } });
    }
    if (app.byId.motion_hall) app.byId.motion_hall.state.occupancy = true;
    const msg = "OGOHLANTIRISH! Koridorda harakat aniqlandi (Tashqarida rejimi).";
    pushEvent({ id: Date.now(), category: 'alert', message: msg, ts: nowTime() });
    triggerAlert(msg);
    speakUz('Diqqat! Koridorda harakat aniqlandi!');
    toast('Xavfsizlik signali ishga tushdi!');
  }

  function togglePermitJoin() {
    const enable = app.permitSec <= 0;
    if (app.mode === 'live') {
      fetch('/api/permit-join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: enable, time: enable ? 180 : 0 }),
      }).catch(function () {});
    }
    startPermitCountdown(enable ? 180 : 0);
    pushEvent({
      id: Date.now(),
      category: 'command',
      message: enable ? 'Zigbee Permit Join yoqildi (180s)' : 'Zigbee Permit Join yopildi',
      ts: nowTime(),
    });
    toast(enable ? 'Yangi Zigbee qurilma qidirilmoqda (180s)' : 'Permit Join yopildi');
  }

  function startPermitCountdown(sec) {
    if (app.permitTimer) { window.clearInterval(app.permitTimer); app.permitTimer = null; }
    app.permitSec = Math.max(0, Math.round(sec));
    updatePermitUi();
    if (app.permitSec > 0) {
      app.permitTimer = window.setInterval(function () {
        app.permitSec -= 1;
        if (app.permitSec <= 0) {
          app.permitSec = 0;
          window.clearInterval(app.permitTimer);
          app.permitTimer = null;
        }
        updatePermitUi();
      }, 1000);
    }
  }

  function updatePermitUi() {
    const btn = document.getElementById('btn-permit-join');
    const lbl = document.getElementById('permit-label');
    const rad = document.getElementById('mesh-radar');
    if (btn) btn.classList.toggle('is-active', app.permitSec > 0);
    if (rad) rad.classList.toggle('is-pairing', app.permitSec > 0);
    if (lbl) lbl.textContent = app.permitSec > 0 ? 'Qidirilmoqda · ' + app.permitSec + 's' : 'Qurilma ulash';
  }

  function requestReport() {
    if (wsSend({ type: 'report' })) {
      toast('Hisobot so‘raldi...');
      return;
    }
    const bed = app.byId.sensor_bedroom.state;
    const pwr = app.byId.sensor_power.state;
    app.report = {
      summary: 'Bugungi sarf ' + (pwr.energy_today || 4.86) + ' kWh, joriy yuklama ' + pwr.power +
        ' W. Yotoqxona ' + bed.temperature + '°C / ' + bed.humidity + '%. Faol: ' + activeCount() + '/' + app.devices.length + '.',
      tip: pwr.power > 320
        ? "Tavsiya: Yuklama biroz yuqori (" + pwr.power + " W). Foydalanilmayotgan chiroqni 50% ga tushiring."
        : "Ajoyib! Energiya sarfi me'yorida (" + pwr.power + " W). Kechki rejimda ~14% tejaladi.",
    };
    app.deckIndex = 0;
    renderAiDeck();
    renderAsideWeather();
    toast('AI hisobot yangilandi');
  }

  /* ========================================================================
     O'zbekcha Kirill → Lotin Gibrid AI Qoidalari (ai_upgrade.py bilan 1:1)
     ======================================================================== */
  const CYR_MAP = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'ғ': "g'", 'д': 'd', 'е': 'e', 'ё': 'yo',
    'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'қ': 'q', 'л': 'l', 'м': 'm',
    'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ў': "o'",
    'ф': 'f', 'х': 'x', 'ҳ': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'ъ': "'", 'ь': '',
    'э': 'e', 'ю': 'yu', 'я': 'ya',
  };

  function normalizeUz(text) {
    let s = String(text || '').toLowerCase().trim();
    let out = '';
    for (let i = 0; i < s.length; i += 1) {
      const ch = s[i];
      out += CYR_MAP[ch] !== undefined ? CYR_MAP[ch] : ch;
    }
    return out.replace(/[ʻʼ’`‘]/g, "'").replace(/\s+/g, ' ');
  }

  function isQuestionUz(s) {
    if (s.indexOf('?') !== -1) return true;
    return /\b(qanday|necha|nechta|qancha|nima|qayer|bormi|ochiqmi|yoniqmi|holati|tushuntir|haqida)\b/.test(s);
  }

  function detectPresenceUz(s) {
    if (/\b(tungi|tunda|uxla|xayrli tun|uyqu)\b/.test(s)) return 'night';
    if (/\b(tashqari|ketdim|ketyapman|ishga|uyda emas|qoriqla)\b/.test(s)) return 'away';
    if (/\b(uyda|keldim|qaytdim|uyga qaytdim)\b/.test(s)) return 'home';
    return null;
  }

  function runLocalRules(rawText) {
    const s = normalizeUz(rawText);
    const numMatch = s.match(/(\d{1,3})/);

    /* 1. Presence ustuvor (savol bo'lmasa) */
    const q = isQuestionUz(s);
    if (!q) {
      const pres = detectPresenceUz(s);
      if (pres) {
        return { presence: pres, actions: [], reply: PRESENCE_META[pres].label + ' rejimi yoqildi.', engine: 'rules', ms: 0 };
      }
      if (/\bkino\b/.test(s)) {
        return {
          presence: null,
          actions: [
            { device: 'curtain_living', payload: { position: 10 } },
            { device: 'sw_living_main', payload: { state: 'ON', brightness: 22, color_temp: 2400 } },
            { device: 'tv_living', payload: { state: 'ON', source: 'YouTube' } },
          ],
          reply: 'Kino rejimi yoqildi: parda 10%, asosiy chiroq 22%, televizor yoqildi.',
          engine: 'rules',
          ms: 0,
        };
      }
    }

    if (q) return null; /* Savollarga har doim Ollama (actions=[]) javob beradi */

    /* 2. Qo'shma buyruqlarni ajratish (va / hamda / keyin / ,) */
    const parts = s.split(/\s*(?:\bva\b|\bhamda\b|\bkeyin\b|,|;)\s*/).filter(Boolean);
    const actions = [];
    const notes = [];

    for (let i = 0; i < parts.length; i += 1) {
      const p = parts[i];
      const pNum = p.match(/(\d{1,3})/);
      const val = pNum ? clamp(parseInt(pNum[1], 10), 0, 100) : (numMatch && parts.length === 1 ? clamp(parseInt(numMatch[1], 10), 0, 100) : null);

      const isOff = /\b(o'?chir|ochir|yop|to'?xtat|off\b|so'?ndir)/.test(p);
      const isOn = !isOff && /\b(yoq|och|qo'?sh|on\b|baland|ko'?tar)/.test(p);
      const isHalf = /\b(yarim|yarm|o'?rta|orta)/.test(p);

      /* Parda */
      if (/\bpard/.test(p)) {
        const targets = /\byotoq/.test(p) ? ['curtain_bedroom'] : (/\b(hamma|barcha)/.test(p) ? ['curtain_living', 'curtain_bedroom'] : ['curtain_living']);
        let pos = null;
        if (isHalf) pos = 50;
        else if (val !== null) pos = val;
        else if (isOff) pos = 0;
        else if (isOn) pos = 100;
        if (pos !== null) {
          targets.forEach(function (id) { actions.push({ device: id, payload: { position: pos } }); });
          notes.push((targets.length > 1 ? 'Pardalar' : app.byId[targets[0]].name) + ' ' + pos + '%');
        }
        continue;
      }

      /* Televizor */
      if (/\b(tv\b|televiz|kino)/.test(p)) {
        if (/\b(ovoz|tovush|vol)/.test(p) && val !== null) {
          actions.push({ device: 'tv_living', payload: { volume: val, mute: false } });
          notes.push('TV ovozi ' + val);
        } else if (/\bkanal/.test(p) && val !== null) {
          actions.push({ device: 'tv_living', payload: { channel: Math.max(1, val) } });
          notes.push('TV ' + Math.max(1, val) + '-kanal');
        } else if (isOff) {
          actions.push({ device: 'tv_living', payload: { state: 'OFF' } });
          notes.push("TV o'chirildi");
        } else if (isOn) {
          actions.push({ device: 'tv_living', payload: { state: 'ON' } });
          notes.push('TV yoqildi');
        }
        continue;
      }

      /* Rozetka */
      if (/\b(rozetk|kompyuter|stol|plug)/.test(p)) {
        if (isOff) { actions.push({ device: 'plug_desk', payload: { state: 'OFF' } }); notes.push("Rozetka o'chirildi"); }
        else if (isOn) { actions.push({ device: 'plug_desk', payload: { state: 'ON' } }); notes.push('Rozetka yoqildi'); }
        continue;
      }

      /* Chiroqlar — aniq xonalar umumiy "yorug'lik" dan oldin! */
      if (/\b(chiro[qg]|svet|lampa|yorug|oshxona|koridor|zal|mehmonxona)/.test(p)) {
        let targets = ['sw_living_main'];
        if (/\boshxon/.test(p)) targets = ['sw_kitchen'];
        else if (/\bkoridor/.test(p)) targets = ['sw_hall'];
        else if (/\b(hamma|barcha)/.test(p)) targets = ['sw_living_main', 'sw_kitchen', 'sw_hall'];

        if (val !== null) {
          targets.forEach(function (id) {
            actions.push({ device: id, payload: { state: val > 0 ? 'ON' : 'OFF', brightness: val } });
          });
          notes.push((targets.length > 1 ? 'Chiroqlar' : app.byId[targets[0]].name) + ' ' + val + '%');
        } else if (isOff) {
          targets.forEach(function (id) { actions.push({ device: id, payload: { state: 'OFF' } }); });
          notes.push((targets.length > 1 ? 'Barcha chiroqlar' : app.byId[targets[0]].name) + " o'chirildi");
        } else if (isOn) {
          targets.forEach(function (id) { actions.push({ device: id, payload: { state: 'ON' } }); });
          notes.push((targets.length > 1 ? 'Barcha chiroqlar' : app.byId[targets[0]].name) + ' yoqildi');
        }
      }
    }

    if (!actions.length) return null;
    return {
      presence: null,
      actions: actions,
      reply: 'Bajarildi: ' + notes.join(', ') + '.',
      engine: 'rules',
      ms: 0,
    };
  }

  function sendChat(text, fromVoice) {
    const clean = String(text || '').trim();
    if (!clean) return;
    app.messages.push({ role: 'user', text: clean });
    app.messages.push({ role: 'typing' });
    renderChatMessages();

    const voiceStatus = document.getElementById('voice-status');
    const voiceReply = document.getElementById('voice-reply');
    if (fromVoice && voiceStatus) voiceStatus.textContent = '«' + clean + '»';

    if (wsSend({ type: 'chat', text: clean })) {
      return;
    }

    /* Demo local gibrid dvigatel */
    const ruleHit = runLocalRules(clean);
    if (ruleHit) {
      window.setTimeout(function () {
        if (ruleHit.presence) {
          setPresence(ruleHit.presence);
        } else {
          ruleHit.actions.forEach(function (a) { sendCommand(a.device, a.payload, true); });
        }
        removeTypingIndicator();
        pushBotMessage(ruleHit);
        pushEvent({ id: Date.now(), category: 'ai', message: 'AI (rules, 0ms): «' + clean + '» → ' + (ruleHit.presence || ruleHit.actions.length + ' amal'), ts: nowTime() });
        if (fromVoice && voiceReply) {
          voiceStatus.textContent = 'Bajarildi';
          voiceReply.textContent = ruleHit.reply;
        }
      }, 90);
      return;
    }

    /* Demo Ollama javobi — savol himoyasi: actions=[] */
    window.setTimeout(function () {
      const bed = app.byId.sensor_bedroom.state;
      const pwr = app.byId.sensor_power.state;
      const s = normalizeUz(clean);
      let reply = "Savolingiz lokal Ollama (qwen2.5:3b) qatlamiga tushdi. Xavfsizlik qoidasi bo'yicha savollarda hech bir qurilma o'zgartirilmaydi (actions=[]).";
      if (s.indexOf('holat') !== -1 || s.indexOf('uy') !== -1 || s.indexOf('hisobot') !== -1) {
        reply = 'Uy ' + PRESENCE_META[app.presence].label.toLowerCase() + ' rejimida. Yotoqxona ' +
          bed.temperature + '°C / ' + bed.humidity + '%, yuklama ' + pwr.power + ' W (' + pwr.energy_today +
          ' kWh). ' + activeCount() + '/' + app.devices.length + ' qurilma faol.';
      } else if (s.indexOf('harorat') !== -1 || s.indexOf('namlik') !== -1) {
        reply = 'Yotoqxonada harorat ' + bed.temperature + '°C, namlik ' + bed.humidity + '%. Qulay me’yor ichida.';
      } else if (s.indexOf('quvvat') !== -1 || s.indexOf('elektr') !== -1 || s.indexOf('energi') !== -1) {
        reply = 'Joriy elektr yuklamasi ' + pwr.power + ' W, bugungi jami sarf ' + pwr.energy_today + ' kWh.';
      }
      const res = { reply: reply, actions: [], presence: null, engine: 'ollama', ms: 620 };
      removeTypingIndicator();
      pushBotMessage(res);
      pushEvent({ id: Date.now(), category: 'ai', message: 'AI (ollama, 620ms): «' + clean + '» → actions=[]', ts: nowTime() });
      if (fromVoice && voiceReply) {
        voiceStatus.textContent = 'AI javobi';
        voiceReply.textContent = reply;
      }
    }, 520);
  }

  function removeTypingIndicator() {
    app.messages = app.messages.filter(function (m) { return m.role !== 'typing'; });
  }

  function pushBotMessage(res) {
    app.messages.push({
      role: 'bot',
      text: res.reply || 'Bajarildi.',
      engine: res.engine || 'rules',
      ms: typeof res.ms === 'number' ? res.ms : 0,
    });
    if (app.messages.length > 40) app.messages.shift();
    const mini = document.getElementById('aside-ai-msg');
    if (mini) mini.textContent = res.reply || 'Bajarildi.';
    renderChatMessages();
    speakUz(res.reply);
    const vo = document.getElementById('voice-overlay');
    if (vo && !vo.hidden) {
      const vr = document.getElementById('voice-reply');
      const vs = document.getElementById('voice-status');
      if (vs) vs.textContent = (res.engine === 'ollama' ? 'Ollama javobi' : 'Bajarildi');
      if (vr) vr.textContent = res.reply || '';
    }
  }

  /* ========================================================================
     RENDER FUNKSIYALARI
     ======================================================================== */
  function renderAll() {
    renderHeaderAndHud();
    renderBanner();
    renderVillaPins();
    renderVillaBottomBar();
    renderProductGrid();
    renderWideDevices();
    renderAsideRoom();
    renderAsideWeather();
    if (app.tab === 'rooms') renderRoomsTab();
    if (app.tab === 'stats') renderStats();
    if (app.tab === 'ai') renderAiTab();
    if (app.tab === 'security') renderSecurity();
  }

  function renderHeaderAndHud() {
    const bed = app.byId.sensor_bedroom ? app.byId.sensor_bedroom.state : { temperature: 22.4, humidity: 48 };
    const pwr = app.byId.sensor_power ? app.byId.sensor_power.state : { power: 342, energy_today: 4.86 };
    const sub = document.getElementById('brand-date');
    if (sub) sub.textContent = PRESENCE_META[app.presence].label + ' · ' + activeCount() + '/' + app.devices.length + ' faol';

    const hm = document.getElementById('hud-mode');
    const ht = document.getElementById('hud-temp');
    const hh = document.getElementById('hud-hum');
    const hp = document.getElementById('hud-power');
    if (hm) hm.textContent = PRESENCE_META[app.presence].label + ' rejimi';
    if (ht) ht.textContent = Number(bed.temperature).toFixed(1) + '°C';
    if (hh) hh.textContent = Math.round(bed.humidity) + '%';
    if (hp) hp.textContent = Math.round(pwr.power) + ' W';

    document.querySelectorAll('[data-presence-set]').forEach(function (el) {
      el.classList.toggle('is-active', el.getAttribute('data-presence-set') === app.presence);
    });
  }

  function renderBanner() {
    const kicker = document.getElementById('banner-kicker');
    const pill = document.getElementById('banner-pill');
    const text = document.getElementById('banner-text');
    const acts = document.getElementById('banner-actions');
    if (!text) return;

    if (app.alertActive) {
      kicker.textContent = 'Xavfsizlik signali';
      pill.textContent = 'Diqqat!';
      text.textContent = app.alertText;
      if (acts) acts.hidden = false;
    } else {
      const bed = app.byId.sensor_bedroom.state;
      const pwr = app.byId.sensor_power.state;
      kicker.textContent = 'Aqilli Uy · ' + PRESENCE_META[app.presence].label;
      pill.textContent = app.presence === 'away' ? "Qo'riqlash" : 'Xavfsiz';
      text.textContent = 'Barcha 10 ta tugun aloqada. ' + activeCount() + ' ta qurilma faol, ' +
        Number(bed.temperature).toFixed(1) + '°C va ' + Math.round(pwr.power) + ' W yuklama.';
      if (acts) acts.hidden = true;
    }
  }

  function renderVillaPins() {
    const metas = {
      living: (app.byId.sw_living_main.state.state === 'ON' ? app.byId.sw_living_main.state.brightness + '%' : 'OFF'),
      bedroom: Number(app.byId.sensor_bedroom.state.temperature).toFixed(1) + '°',
      kitchen: (app.byId.sw_kitchen.state.state === 'ON' ? app.byId.sw_kitchen.state.brightness + '%' : 'OFF'),
      hall: app.alertActive ? 'HARAKAT!' : (app.byId.sw_hall.state.state === 'ON' ? 'ON' : 'Tinch'),
      study: app.byId.plug_desk.state.state === 'ON' ? Math.round(app.byId.plug_desk.state.power) + ' W' : 'OFF',
    };
    document.querySelectorAll('.villa-pin').forEach(function (pin) {
      const rk = pin.getAttribute('data-pin-room');
      const rs = roomActiveState(rk);
      pin.classList.toggle('is-selected', rk === app.selectedRoom);
      pin.classList.toggle('is-dim', !rs.anyOn && rk !== 'bedroom');
      pin.classList.toggle('is-alert', rk === 'hall' && app.alertActive);
      const em = pin.querySelector('[data-pin-meta]');
      if (em) em.textContent = metas[rk] || '';
    });
  }

  function renderVillaBottomBar() {
    const bar = document.getElementById('villa-bottom-bar');
    if (!bar) return;
    const modes = [
      { key: 'home', title: 'Uyda', sub: 'Asosiy rejim', ico: '⌂' },
      { key: 'away', title: 'Tashqarida', sub: "Qo'riqlash faol", ico: '◈' },
      { key: 'night', title: 'Tunda', sub: 'Tinch uyqu', ico: '☾' },
    ];
    let html = modes.map(function (m) {
      const act = app.presence === m.key ? ' is-active' : '';
      return '<button type="button" class="vpill' + act + '" data-presence-set="' + m.key + '">' +
        '<span class="vpill-ico">' + m.ico + '</span>' +
        '<span><strong>' + m.title + '</strong><span>' + m.sub + '</span></span>' +
      '</button>';
    }).join('');
    html += '<button type="button" class="vpill" data-scene-run="cinema">' +
      '<span class="vpill-ico">▶</span>' +
      '<span><strong>Kino rejimi</strong><span>Parda 10% · TV</span></span>' +
    '</button>';
    html += '<button type="button" class="vpill" id="vpill-motion">' +
      '<span class="vpill-ico">' + (app.alertActive ? '!' : '✓') + '</span>' +
      '<span><strong>' + (app.alertActive ? 'Xavf aniqlandi' : 'Uy xavfsiz') + '</strong><span>' + (app.alertActive ? 'Tasdiqlash' : 'Harakat testi') + '</span></span>' +
    '</button>';
    bar.innerHTML = html;
  }

  /* 2x2 (desktopda 4 ustun) Luks 3D Hardware Product Grid (image-2!) */
  function renderProductGrid() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;

    const bulb = app.byId.sw_living_main;
    const bulbOn = bulb.state.state === 'ON';
    const bulbPct = bulb.state.brightness || 0;
    const bulbBrightFilter = bulbOn ? (0.55 + (bulbPct / 100) * 0.65).toFixed(2) : '0.35';

    const clim = app.byId.sensor_bedroom;
    const plug = app.byId.plug_desk;
    const plugOn = plug.state.state === 'ON';
    const mot = app.byId.motion_hall;
    const motHit = Boolean(mot.state.occupancy) || app.alertActive;

    grid.innerHTML =
      /* 1. Iqlim sensori (3D Sapphire Dial + jonli harorat) */
      '<article class="pcard glow-emerald is-on" data-open-sheet="sensor_bedroom">' +
        '<div class="pcard-head">' +
          '<div><div class="pcard-name">Iqlim sensori</div><div class="pcard-room">Yotoqxona</div></div>' +
          '<span class="pcard-pill">' + Math.round(clim.state.battery || 92) + '%</span>' +
        '</div>' +
        '<div class="pcard-media">' +
          '<img src="' + ASSETS.thermostat + '" alt="Iqlim sensori" class="pcard-img" />' +
          '<div class="dial-readout">' +
            '<span class="dial-temp">' + Number(clim.state.temperature).toFixed(1) + '°</span>' +
            '<span class="dial-hum">' + Math.round(clim.state.humidity) + '% namlik</span>' +
          '</div>' +
        '</div>' +
        '<div class="pcard-foot"><span class="pcard-cta">Diagnostika</span></div>' +
      '</article>' +

      /* 2. Ish stoli rozetkasi (3D Cylindrical Hub + Cyan/Emerald Ring) */
      '<article class="pcard glow-cyan' + (plugOn ? ' is-on' : '') + '" data-quick-toggle="plug_desk">' +
        '<div class="pcard-head">' +
          '<div><div class="pcard-name">Rozetka</div><div class="pcard-room">Ish xonasi</div></div>' +
          '<span class="pcard-pill">' + (plugOn ? 'ON' : 'OFF') + '</span>' +
        '</div>' +
        '<div class="pcard-media">' +
          '<img src="' + ASSETS.plug + '" alt="Aqilli rozetka" class="pcard-img" />' +
        '</div>' +
        '<div class="pcard-foot"><span class="pcard-cta">' + (plugOn ? Math.round(plug.state.power) + ' W · ' + plug.state.energy_today + ' kWh' : "O'chirilgan") + '</span></div>' +
      '</article>' +

      /* 3. Asosiy chiroq (3D Glowing Golden Smart Bulb) */
      '<article class="pcard glow-gold' + (bulbOn ? ' is-on' : '') + '" data-open-sheet="sw_living_main">' +
        '<div class="pcard-head">' +
          '<div><div class="pcard-name">Asosiy chiroq</div><div class="pcard-room">Zal</div></div>' +
          '<button type="button" class="pcard-pill" data-quick-toggle="sw_living_main">' + (bulbOn ? bulbPct + '%' : 'OFF') + '</button>' +
        '</div>' +
        '<div class="pcard-media">' +
          '<img src="' + ASSETS.bulb + '" alt="Asosiy chiroq" class="pcard-img is-screen" style="filter:brightness(' + bulbBrightFilter + ')" />' +
        '</div>' +
        '<div class="pcard-foot"><span class="pcard-cta">' + (bulbOn ? bulbPct + '% · ' + (bulb.state.color_temp || 3200) + 'K' : "Yoqish / Sozlash") + '</span></div>' +
      '</article>' +

      /* 4. Harakat sensori (3D Matte Ceramic Dome Pod) */
      '<article class="pcard ' + (motHit ? 'glow-danger is-on' : 'glow-emerald is-on') + '" data-open-sheet="motion_hall">' +
        '<div class="pcard-head">' +
          '<div><div class="pcard-name">Harakat</div><div class="pcard-room">Koridor</div></div>' +
          '<span class="pcard-pill">' + (motHit ? 'XAVF' : 'ON') + '</span>' +
        '</div>' +
        '<div class="pcard-media">' +
          '<img src="' + ASSETS.sensor + '" alt="Harakat sensori" class="pcard-img" />' +
        '</div>' +
        '<div class="pcard-foot"><span class="pcard-cta">' + (motHit ? 'Harakat aniqlandi!' : 'Tinch · ' + (mot.state.illuminance || 145) + ' lx') + '</span></div>' +
      '</article>';
  }

  /* Televizor + 2 ta buklangan parda + 2 ta qo'shimcha chiroq */
  function renderWideDevices() {
    const wrap = document.getElementById('wide-devices-grid');
    if (!wrap) return;
    const tv = app.byId.tv_living;
    const c1 = app.byId.curtain_living;
    const c2 = app.byId.curtain_bedroom;
    const lk = app.byId.sw_kitchen;
    const lh = app.byId.sw_hall;

    wrap.innerHTML =
      renderTvCardHtml(tv, true) +
      renderCurtainCardHtml(c1) +
      renderCurtainCardHtml(c2) +
      renderMiniLightHtml(lk) +
      renderMiniLightHtml(lh);
  }

  function renderTvCardHtml(tv, fullDesk) {
    const on = tv.state.state === 'ON';
    return '<article class="wcard' + (on ? ' is-on' : '') + (fullDesk ? ' is-full-desk' : '') + '">' +
      '<div class="tv-card-inner">' +
        '<div class="tv-thumb-box" data-open-sheet="tv_living" style="cursor:pointer">' +
          '<img src="' + ASSETS.tv + '" alt="Televizor" />' +
        '</div>' +
        '<div>' +
          '<div class="tv-meta-head">' +
            '<div><div class="tv-title">Televizor</div><div class="tv-sub">' + (on ? esc(tv.state.source || 'YouTube') + ' · ' + (tv.state.channel || 5) + '-kanal' : "O'chirilgan · IR ko'prik") + '</div></div>' +
            '<label class="gold-switch"><input type="checkbox" data-toggle-dev="tv_living"' + (on ? ' checked' : '') + ' /><span class="gold-track"></span></label>' +
          '</div>' +
          '<div class="tv-controls-row">' +
            '<button type="button" class="tv-mini-btn" data-tv-vol="-5">−</button>' +
            '<span class="tv-vol-num">' + (tv.state.mute ? 'Jim' : (tv.state.volume || 28) + '%') + '</span>' +
            '<button type="button" class="tv-mini-btn" data-tv-vol="5">+</button>' +
            '<button type="button" class="tv-mini-btn is-accent" data-open-sheet="tv_living">IR Pult ›</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderCurtainCardHtml(dev) {
    const pos = clamp(Number(dev.state.position || 0), 0, 100);
    const rname = ROOM_META[dev.room] ? ROOM_META[dev.room].short : dev.room;
    return '<article class="wcard">' +
      '<div class="curtain-head">' +
        '<div><div class="tv-title">' + esc(dev.name) + '</div><div class="tv-sub">' + esc(rname) + ' · ' + (pos === 0 ? 'Yopiq' : pos === 100 ? "To'liq ochiq" : 'Qisman ochiq') + '</div></div>' +
        '<span class="curtain-pct" data-curtain-lbl="' + dev.id + '">' + pos + '%</span>' +
      '</div>' +
      '<div class="curtain-window" style="--open:' + pos + '%" data-open-sheet="' + dev.id + '" data-curtain-win="' + dev.id + '">' +
        '<div class="curtain-rail"></div>' +
        '<div class="curtain-glass-bars"></div>' +
        '<div class="drape drape-l"></div>' +
        '<div class="drape drape-r"></div>' +
      '</div>' +
      '<div class="curtain-slider-row">' +
        '<input type="range" min="0" max="100" value="' + pos + '" class="lux-range" style="--val:' + pos + '%" data-curtain-range="' + dev.id + '" aria-label="' + esc(dev.name) + '" />' +
        '<div class="curtain-presets">' +
          [0, 50, 100].map(function (v) {
            return '<button type="button" class="cpre' + (pos === v ? ' is-on' : '') + '" data-curtain-set="' + dev.id + ':' + v + '">' + v + '</button>';
          }).join('') +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function renderMiniLightHtml(dev) {
    const on = dev.state.state === 'ON';
    const pct = dev.state.brightness || 80;
    const rname = ROOM_META[dev.room] ? ROOM_META[dev.room].short : dev.room;
    return '<article class="pcard is-half glow-gold' + (on ? ' is-on' : '') + '" style="min-height:178px" data-open-sheet="' + dev.id + '">' +
      '<div class="pcard-head">' +
        '<div><div class="pcard-name">' + esc(dev.name) + '</div><div class="pcard-room">' + esc(rname) + '</div></div>' +
        '<button type="button" class="pcard-pill" data-quick-toggle="' + dev.id + '">' + (on ? pct + '%' : 'OFF') + '</button>' +
      '</div>' +
      '<div class="pcard-media" style="height:86px">' +
        '<img src="' + ASSETS.bulb + '" alt="' + esc(dev.name) + '" class="pcard-img is-screen" style="max-height:84px" />' +
      '</div>' +
      '<div class="pcard-foot"><span class="pcard-cta">' + (on ? pct + '% · ' + (dev.state.color_temp || 3600) + 'K' : "O'chirilgan") + '</span></div>' +
    '</article>';
  }

  /* Desktop o'ng panel: Tanlangan xona jonli foto kartasi (image-1!) */
  function renderAsideRoom() {
    const card = document.getElementById('aside-room-card');
    if (!card) return;
    const rk = app.selectedRoom;
    const meta = ROOM_META[rk] || ROOM_META.living;
    const rs = roomActiveState(rk);
    const extra = rk === 'bedroom'
      ? Number(app.byId.sensor_bedroom.state.temperature).toFixed(1) + '°C · ' + Math.round(app.byId.sensor_bedroom.state.humidity) + '%'
      : rs.on + ' / ' + rs.total + ' faol';

    card.innerHTML =
      '<div class="spot-photo-wrap" data-goto-room="' + rk + '">' +
        '<img src="' + meta.img + '" alt="' + esc(meta.name) + '" style="' + (rs.anyOn ? '' : 'filter:brightness(0.45) saturate(0.5)') + '" />' +
        '<span class="spot-photo-badge">● ' + esc(meta.hint) + '</span>' +
      '</div>' +
      '<div class="spot-head">' +
        '<div>' +
          '<div class="spot-title">' + esc(meta.name) + '</div>' +
          '<div class="spot-sub">' + esc(extra) + '</div>' +
        '</div>' +
        '<label class="gold-switch" title="Xona boshqaruvi">' +
          '<input type="checkbox" data-room-master="' + rk + '"' + (rs.anyOn ? ' checked' : '') + ' />' +
          '<span class="gold-track"></span>' +
        '</label>' +
      '</div>';
  }

  function renderAsideWeather() {
    const bed = app.byId.sensor_bedroom.state;
    const t = document.getElementById('wc-temp');
    const c = document.getElementById('wc-cond');
    const tip = document.getElementById('wc-tip');
    if (t) t.textContent = Number(bed.temperature).toFixed(1) + '° C';
    if (c) c.textContent = 'Namlik ' + Math.round(bed.humidity) + '% · Qulay';
    if (tip) tip.textContent = app.report.tip;
  }

  /* TAB 2: Xonalar & Ssenariylar (image-4!) */
  function renderRoomsTab() {
    if (app.roomsView === 'scenes') {
      const sl = document.getElementById('scene-list');
      if (!sl) return;
      sl.innerHTML = SCENES.map(function (sc) {
        return '<div class="scene-row">' +
          '<div class="scene-ico ' + sc.tone + '">' + sc.icon + '</div>' +
          '<div class="scene-copy"><strong>' + esc(sc.title) + '</strong><span>' + esc(sc.desc) + '</span></div>' +
          '<button type="button" class="scene-play" data-scene-run="' + sc.id + '" aria-label="' + esc(sc.title) + '">▶</button>' +
        '</div>';
      }).join('');
      return;
    }

    const listEl = document.getElementById('room-photo-list');
    if (listEl) {
      const keys = Object.keys(ROOM_META);
      listEl.innerHTML = keys.map(function (rk) {
        const meta = ROOM_META[rk];
        const rs = roomActiveState(rk);
        const sel = rk === app.selectedRoom ? ' is-selected' : '';
        const off = !rs.anyOn && rk !== 'bedroom' ? ' is-off' : '';
        let stat = rs.on + ' / ' + rs.total + ' qurilma faol';
        if (rk === 'bedroom') {
          stat = Number(app.byId.sensor_bedroom.state.temperature).toFixed(1) + '°C · ' +
            Math.round(app.byId.sensor_bedroom.state.humidity) + '% · ' + stat;
        } else if (rk === 'study' && app.byId.plug_desk.state.state === 'ON') {
          stat = Math.round(app.byId.plug_desk.state.power) + ' W · ' + stat;
        }
        return '<div class="rphoto-card' + sel + off + '" data-select-room="' + rk + '">' +
          '<img src="' + meta.img + '" alt="' + esc(meta.name) + '" class="rphoto-bg" />' +
          '<div class="rphoto-scrim"></div>' +
          '<div class="rphoto-spacer"></div>' +
          '<div class="rphoto-info">' +
            '<div class="rphoto-name">' + esc(meta.name) + '</div>' +
            '<div class="rphoto-meta">' + esc(stat) + '</div>' +
          '</div>' +
          '<div class="rphoto-ctrl">' +
            '<label class="gold-switch"><input type="checkbox" data-room-master="' + rk + '"' + (rs.anyOn ? ' checked' : '') + ' /><span class="gold-track"></span></label>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    const detail = document.getElementById('room-detail-panel');
    if (detail) {
      const rk = app.selectedRoom;
      const meta = ROOM_META[rk];
      const devs = roomDevices(rk);
      detail.innerHTML =
        '<div class="sec-head"><h3 class="sec-title">' + esc(meta.name) + ' qurilmalari</h3><span class="sec-muted">' + devs.length + ' ta</span></div>' +
        '<div class="usage-rows">' +
          devs.map(function (d) {
            const on = isDeviceActive(d);
            let sub = 'LQI ' + (d.state.linkquality || 200);
            if (d.type === 'cover') sub = d.state.position + '% ochiq · ' + d.model;
            else if (d.type === 'light') sub = (on ? d.state.brightness + '% · ' + (d.state.color_temp || 3200) + 'K' : "O'chirilgan");
            else if (d.type === 'plug') sub = (on ? d.state.power + ' W' : "O'chirilgan") + ' · ' + d.state.energy_today + ' kWh';
            else if (d.type === 'tv') sub = on ? d.state.source + ' · ovoz ' + d.state.volume : "O'chirilgan";
            else if (d.id === 'sensor_bedroom') sub = d.state.temperature + '°C · ' + d.state.humidity + '% · bat ' + d.state.battery + '%';
            else if (d.id === 'motion_hall') sub = (d.state.occupancy ? 'Harakat!' : 'Tinch') + ' · bat ' + d.state.battery + '%';
            else if (d.id === 'sensor_power') sub = d.state.power + ' W · ' + d.state.energy_today + ' kWh';

            const right = (d.type === 'light' || d.type === 'plug' || d.type === 'tv')
              ? '<label class="gold-switch"><input type="checkbox" data-toggle-dev="' + d.id + '"' + (on ? ' checked' : '') + ' /><span class="gold-track"></span></label>'
              : '<button type="button" class="chip-act" data-open-sheet="' + d.id + '">Boshqarish ›</button>';

            return '<div class="urow" data-open-sheet="' + d.id + '" style="cursor:pointer">' +
              '<div class="urow-info"><div class="urow-name">' + esc(d.name) + '</div><div class="urow-tag ' + (on ? 'is-norm' : 'is-off') + '">' + esc(sub) + '</div></div>' +
              right +
            '</div>';
          }).join('') +
        '</div>';
    }
  }

  /* TAB 3: Statistika & Energiya (image-3!) */
  function renderStats() {
    const pwr = app.byId.sensor_power.state;
    const watts = Math.round(pwr.power || 342);
    const todayKwh = Number(pwr.energy_today || 4.86);
    const period = STATS_DATA[app.statsPeriod] || STATS_DATA.day;

    const gw = document.getElementById('gmini-watts');
    const ge = document.getElementById('gmini-est');
    if (gw) gw.textContent = watts + ' W';
    if (ge) ge.textContent = Math.round(todayKwh * 30) + ' kWh';

    /* 1. Semi-circle Arc Gauge SVG */
    const gaugeWrap = document.getElementById('power-gauge-wrap');
    if (gaugeWrap) {
      const maxW = 1000;
      const frac = clamp(watts / maxW, 0.06, 0.98);
      const r = 84;
      const cx = 110;
      const cy = 102;
      const startDeg = 195;
      const sweepDeg = 150;
      const endDeg = startDeg + sweepDeg;
      const valDeg = startDeg + sweepDeg * frac;
      const arcBg = describeArc(cx, cy, r, startDeg, endDeg);
      const arcVal = describeArc(cx, cy, r, startDeg, valDeg);
      const pt = polarToCartesian(cx, cy, r, valDeg);
      const accentColor = app.theme === 'blue' ? '#3b82f6' : '#f2d24b';

      gaugeWrap.innerHTML =
        '<svg class="gauge-svg" viewBox="0 0 220 128">' +
          '<defs><linearGradient id="gArc" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#34d399"/><stop offset="55%" stop-color="' + accentColor + '"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>' +
          '<path d="' + arcBg + '" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="14" stroke-linecap="round"/>' +
          '<path d="' + arcVal + '" fill="none" stroke="url(#gArc)" stroke-width="14" stroke-linecap="round"/>' +
          '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="8" fill="#ffffff" stroke="' + accentColor + '" stroke-width="3.5"/>' +
          '<text x="110" y="72" text-anchor="middle" fill="' + accentColor + '" font-size="14" font-weight="700">⚡</text>' +
          '<text x="110" y="100" text-anchor="middle" fill="currentColor" font-size="25" font-weight="700" letter-spacing="-0.8">' + todayKwh.toFixed(2) + ' kWh</text>' +
          '<text x="110" y="118" text-anchor="middle" fill="#8b9085" font-size="10">' + watts + ' W / 1000 W limit</text>' +
        '</svg>';
    }

    /* 2. Multi-segment Donut Chart (image-3!) */
    const plugW = app.byId.plug_desk.state.state === 'ON' ? Math.round(app.byId.plug_desk.state.power) : 25;
    const tvW = app.byId.tv_living.state.state === 'ON' ? 94 : 18;
    const lightW =
      (app.byId.sw_living_main.state.state === 'ON' ? Math.round(45 * app.byId.sw_living_main.state.brightness / 100) : 0) +
      (app.byId.sw_kitchen.state.state === 'ON' ? Math.round(32 * app.byId.sw_kitchen.state.brightness / 100) : 0) +
      (app.byId.sw_hall.state.state === 'ON' ? 18 : 0) + 12;
    const baseW = 48;
    const sumW = plugW + tvW + lightW + baseW;
    const segs = [
      { label: 'Rozetka', pct: Math.round((plugW / sumW) * 100), color: '#f2d24b' },
      { label: 'Televizor', pct: Math.round((tvW / sumW) * 100), color: '#c084fc' },
      { label: 'Chiroqlar', pct: Math.round((lightW / sumW) * 100), color: '#3b82f6' },
      { label: 'Tizim / Fon', pct: 0, color: '#22d3ee' },
    ];
    segs[3].pct = Math.max(5, 100 - segs[0].pct - segs[1].pct - segs[2].pct);

    const donutTitle = document.getElementById('donut-title');
    if (donutTitle) donutTitle.textContent = period.title;

    const donutWrap = document.getElementById('donut-chart-wrap');
    if (donutWrap) {
      const r = 64;
      const circ = 2 * Math.PI * r;
      let offset = 0;
      const circles = segs.map(function (sg) {
        const len = (sg.pct / 100) * circ;
        const gap = 4;
        const dash = Math.max(2, len - gap) + ' ' + circ;
        const html = '<circle cx="88" cy="88" r="' + r + '" fill="none" stroke="' + sg.color +
          '" stroke-width="18" stroke-dasharray="' + dash + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" transform="rotate(-90 88 88)"/>';
        offset += len;
        return html;
      }).join('');
      const centerVal = app.statsPeriod === 'day' ? todayKwh.toFixed(1) : period.total;
      donutWrap.innerHTML =
        '<svg class="donut-svg" viewBox="0 0 176 176">' +
          '<circle cx="88" cy="88" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="18"/>' +
          circles +
          '<text x="88" y="88" text-anchor="middle" fill="currentColor" font-size="22" font-weight="700">' + centerVal + '</text>' +
          '<text x="88" y="106" text-anchor="middle" fill="#8b9085" font-size="10">kWh</text>' +
        '</svg>';
    }

    const leg = document.getElementById('donut-legend');
    if (leg) {
      leg.innerHTML = segs.map(function (sg) {
        return '<div class="dleg-item">' +
          '<span class="dleg-left"><i class="dleg-dot" style="background:' + sg.color + '"></i>' + sg.label + '</span>' +
          '<span class="dleg-val">' + sg.pct + '%</span>' +
        '</div>';
      }).join('');
    }

    /* 3. Glowing Top-Capped Vertical Bar Chart */
    const bt = document.getElementById('bar-total');
    const btr = document.getElementById('bar-trend');
    if (bt) bt.textContent = (app.statsPeriod === 'day' ? todayKwh.toFixed(2) : period.total) + ' kWh';
    if (btr) btr.textContent = period.trend;

    const bc = document.getElementById('bar-chart');
    if (bc) {
      const mx = Math.max.apply(null, period.values);
      bc.innerHTML = period.values.map(function (v, idx) {
        const h = Math.max(12, Math.round((v / mx) * 100));
        const peak = v === mx ? ' is-peak' : '';
        return '<div class="bcol' + peak + '">' +
          '<span class="bcol-val">' + v + '</span>' +
          '<div class="bcol-bar" style="height:' + h + '%"></div>' +
          '<span class="bcol-lbl">' + period.labels[idx] + '</span>' +
        '</div>';
      }).join('');
    }

    /* 4. Qurilmalar sarfi ro'yxati */
    const ur = document.getElementById('usage-rows');
    if (ur) {
      const rows = [
        { id: 'plug_desk', w: app.byId.plug_desk.state.state === 'ON' ? Math.round(app.byId.plug_desk.state.power) : 0, kwh: '1.84 kWh', bg: '#f2d24b', sym: '⚡', high: true },
        { id: 'tv_living', w: app.byId.tv_living.state.state === 'ON' ? 94 : 0, kwh: '1.12 kWh', bg: '#c084fc', sym: '▶', high: false },
        { id: 'sw_living_main', w: app.byId.sw_living_main.state.state === 'ON' ? Math.round(45 * app.byId.sw_living_main.state.brightness / 100) : 0, kwh: '0.68 kWh', bg: '#3b82f6', sym: '☀', high: false },
        { id: 'sw_kitchen', w: app.byId.sw_kitchen.state.state === 'ON' ? Math.round(32 * app.byId.sw_kitchen.state.brightness / 100) : 0, kwh: '0.44 kWh', bg: '#22d3ee', sym: '☼', high: false },
      ];
      ur.innerHTML = rows.map(function (r) {
        const d = app.byId[r.id];
        const on = d.state.state === 'ON';
        const tag = !on ? { cls: 'is-off', txt: "O'chirilgan" } : (r.high ? { cls: 'is-high', txt: 'Yuqori yuklama' } : { cls: 'is-norm', txt: 'Normal' });
        return '<div class="urow">' +
          '<div class="urow-ico" style="background:' + r.bg + '">' + r.sym + '</div>' +
          '<div class="urow-info"><div class="urow-name">' + esc(d.name) + '</div><div class="urow-tag ' + tag.cls + '">' + tag.txt + '</div></div>' +
          '<div class="urow-val"><strong>' + r.w + ' W</strong><span>' + r.kwh + '</span></div>' +
          '<label class="gold-switch"><input type="checkbox" data-toggle-dev="' + d.id + '"' + (on ? ' checked' : '') + ' /><span class="gold-track"></span></label>' +
        '</div>';
      }).join('');
    }

    /* 5. Smart Insights */
    const ig = document.getElementById('insights-grid');
    if (ig) {
      ig.innerHTML =
        '<div class="ins-card"><div class="ins-badge">✓</div><div><strong>Ajoyib natija</strong><p>Bu hafta o‘tgan haftaga nisbatan 18% kamroq elektr sarfladingiz (~24 000 so‘m tejam).</p></div></div>' +
        '<div class="ins-card"><div class="ins-badge">✦</div><div><strong>AI tavsiyasi</strong><p>' + esc(app.report.tip) + '</p></div></div>';
    }
  }

  /* TAB 4: AI Yordamchi */
  function renderAiTab() {
    renderAiDeck();
    renderChatMessages();
  }

  function renderAiDeck() {
    const deck = document.getElementById('ai-deck');
    if (!deck) return;
    const cards = [
      { kicker: 'AI kunlik hisobot', tag: 'Hisobot', cls: 't-light', body: app.report.summary },
      { kicker: 'Energiya tavsiyasi', tag: 'Tejam', cls: 't-gold', body: app.report.tip },
      { kicker: 'Zigbee xavfsizlik', tag: app.alertActive ? 'Xavf' : 'Barqaror', cls: 't-green', body: '10/10 qurilma aloqada (Kanal 15, PAN 0x1A62). Gibrid himoya faol: savollarda actions=[].' },
    ];
    deck.innerHTML = cards.map(function (c, i) {
      const pos = (i - app.deckIndex + cards.length) % cards.length;
      return '<div class="deck-card" data-pos="' + pos + '">' +
        '<div class="deck-head"><span class="deck-kicker">' + esc(c.kicker) + '</span><span class="deck-tag ' + c.cls + '">' + esc(c.tag) + '</span></div>' +
        '<p class="deck-body">' + esc(c.body) + '</p>' +
      '</div>';
    }).join('');
  }

  function renderChatMessages() {
    const box = document.getElementById('chat-messages');
    if (!box) return;
    box.innerHTML = app.messages.map(function (m) {
      if (m.role === 'typing') {
        return '<div class="msg msg-bot"><div class="typing-dots"><i></i><i></i><i></i></div></div>';
      }
      if (m.role === 'user') {
        return '<div class="msg msg-user">' + esc(m.text) + '</div>';
      }
      const isRules = m.engine === 'rules';
      return '<div class="msg msg-bot">' +
        '<div class="msg-meta"><span class="eng-tag ' + (isRules ? 'eng-rules' : 'eng-ollama') + '">' +
          (isRules ? 'Qoidalar · ' + m.ms + ' ms' : 'Ollama · ' + m.ms + ' ms') +
        '</span></div>' +
        '<div>' + esc(m.text) + '</div>' +
      '</div>';
    }).join('');
    box.scrollTop = box.scrollHeight;
  }

  /* TAB 5: Xavfsizlik, Zigbee Mesh & Jurnal */
  function renderSecurity() {
    const title = document.getElementById('shield-title');
    const sub = document.getElementById('shield-sub');
    const cta = document.getElementById('btn-test-motion');
    if (title) title.textContent = app.alertActive ? 'Harakat aniqlandi!' : "To'liq xavfsizlik";
    if (sub) sub.textContent = app.alertActive ? app.alertText : "Hech qanday xavf yo'q · 10/10 Zigbee tugun aloqada";
    if (cta) cta.textContent = app.alertActive ? 'Ogohlantirishni yopish' : 'Harakat testini sinash';

    const cg = document.getElementById('cam-grid');
    if (cg) {
      const cams = [
        { rk: 'hall', lbl: 'Kirish · Koridor', alert: app.alertActive },
        { rk: 'living', lbl: 'Yashash xonasi', alert: false },
        { rk: 'bedroom', lbl: 'Yotoqxona', alert: false },
        { rk: 'kitchen', lbl: 'Oshxona', alert: false },
      ];
      cg.innerHTML = cams.map(function (c) {
        return '<div class="cam-card' + (c.alert ? ' is-alert' : '') + '" data-goto-room="' + c.rk + '">' +
          '<img src="' + ROOM_META[c.rk].img + '" alt="' + esc(c.lbl) + '" />' +
          '<div class="cam-meta"><strong>' + esc(c.lbl) + '</strong><span>● ' + (c.alert ? 'Harakat!' : 'Online') + '</span></div>' +
        '</div>';
      }).join('');
    }

    if (app.secView === 'mesh') renderMesh();
    if (app.secView === 'log') renderLogList();
    const lc = document.getElementById('log-count');
    if (lc) lc.textContent = String(app.events.length);
  }

  function renderMesh() {
    const svg = document.getElementById('mesh-svg');
    if (svg) {
      const coords = {
        coordinator: { x: 280, y: 158, label: 'CC2652P', role: 'coordinator' },
        sw_living_main: { x: 170, y: 102, label: 'Asosiy chiroq', role: 'router' },
        curtain_living: { x: 392, y: 92, label: 'Zal pardasi', role: 'router' },
        sw_kitchen: { x: 408, y: 222, label: 'Oshxona', role: 'router' },
        sensor_power: { x: 280, y: 266, label: 'Hisoblagich', role: 'router' },
        curtain_bedroom: { x: 74, y: 64, label: 'Yotoq parda', role: 'router' },
        sensor_bedroom: { x: 64, y: 158, label: 'Iqlim', role: 'end' },
        sw_hall: { x: 148, y: 230, label: 'Koridor', role: 'router' },
        motion_hall: { x: 66, y: 264, label: 'Harakat', role: 'end' },
        plug_desk: { x: 248, y: 48, label: 'Rozetka', role: 'router' },
        tv_living: { x: 488, y: 152, label: 'TV IR', role: 'ir' },
      };
      const colors = { coordinator: '#f2d24b', router: '#34d399', end: '#38bdf8', ir: '#c084fc' };
      let rings = '';
      [58, 114, 172].forEach(function (r) {
        rings += '<circle cx="280" cy="158" r="' + r + '" fill="none" stroke="rgba(255,255,255,0.06)" stroke-dasharray="3 5"/>';
      });
      let lines = '';
      app.devices.forEach(function (d) {
        const a = coords[d.id];
        const b = coords[d.parent || 'coordinator'] || coords.coordinator;
        if (!a || !b) return;
        const lqi = d.state.linkquality || 200;
        const col = lqi >= 190 ? 'rgba(52,211,153,0.45)' : 'rgba(242,210,75,0.42)';
        lines += '<line x1="' + b.x + '" y1="' + b.y + '" x2="' + a.x + '" y2="' + a.y + '" stroke="' + col + '" stroke-width="1.6"/>';
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2;
        lines += '<text x="' + mx.toFixed(0) + '" y="' + (my - 3).toFixed(0) + '" text-anchor="middle" fill="rgba(255,255,255,0.45)" font-size="8.5" font-family="monospace">' + lqi + '</text>';
      });

      let nodes = '';
      Object.keys(coords).forEach(function (id) {
        const n = coords[id];
        const col = colors[n.role] || '#34d399';
        const r = id === 'coordinator' ? 14 : 9.5;
        const click = id === 'coordinator' ? '' : ' data-open-sheet="' + id + '" style="cursor:pointer"';
        nodes += '<g' + click + '>' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + (r + 5) + '" fill="' + col + '" fill-opacity="0.16"/>' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + r + '" fill="#090b08" stroke="' + col + '" stroke-width="2.2"/>' +
          '<circle cx="' + n.x + '" cy="' + n.y + '" r="3" fill="' + col + '"/>' +
          '<text x="' + n.x + '" y="' + (n.y + r + 13) + '" text-anchor="middle" fill="#eef0e8" font-size="9.5" font-weight="600">' + esc(n.label) + '</text>' +
        '</g>';
      });
      svg.innerHTML = rings + lines + nodes;
    }

    const list = document.getElementById('mesh-nodes-list');
    if (list) {
      list.innerHTML = app.devices.map(function (d) {
        const lqi = d.state.linkquality || 200;
        const bat = typeof d.state.battery === 'number' ? 'Batareya: ' + d.state.battery + '%' : '220V · ' + (d.role || 'router');
        return '<div class="mnode-row" data-open-sheet="' + d.id + '">' +
          '<div class="mnode-left"><strong>' + esc(d.name) + '</strong><span>' + esc(d.id) + ' · ' + esc(d.model || 'Zigbee 3.0') + '</span></div>' +
          '<div class="mnode-right"><div class="mnode-lqi">LQI ' + lqi + '</div><div class="mnode-bat">' + esc(bat) + '</div></div>' +
        '</div>';
      }).join('');
    }
    updatePermitUi();
  }

  function renderLogList() {
    const box = document.getElementById('log-list');
    if (!box) return;
    const rows = app.events.filter(function (ev) {
      return app.logCat === 'all' || ev.category === app.logCat;
    });
    if (!rows.length) {
      box.innerHTML = '<div class="log-item"><div class="log-msg" style="color:var(--text-3)">Bu toifada hodisalar yo‘q.</div></div>';
      return;
    }
    box.innerHTML = rows.map(function (ev) {
      return '<div class="log-item">' +
        '<span class="log-dot c-' + esc(ev.category) + '"></span>' +
        '<div class="log-msg">' + esc(ev.message) + '</div>' +
        '<span class="log-ts">' + esc(ev.ts) + '</span>' +
      '</div>';
    }).join('');
  }

  /* ========================================================================
     BOTTOM SHEET OYNALARI (Yoritish 3D Arc Dimmer, Parda, TV Pult, Sozlamalar)
     ======================================================================== */
  function openSheet(kind, id) {
    app.activeSheet = { kind: kind, id: id || null };
    document.getElementById('sheet-backdrop').hidden = false;
    document.getElementById('sheet').hidden = false;
    if (kind === 'settings') {
      renderSettingsSheet();
    } else if (kind === 'device' && app.byId[id]) {
      renderDeviceSheet(app.byId[id]);
    }
  }

  function closeSheet() {
    app.activeSheet = null;
    document.getElementById('sheet-backdrop').hidden = true;
    document.getElementById('sheet').hidden = true;
  }

  function refreshActiveSheet(deviceId) {
    if (!app.activeSheet || app.activeSheet.kind !== 'device') return;
    if (app.activeSheet.id === deviceId && app.byId[deviceId]) {
      renderDeviceSheet(app.byId[deviceId]);
    }
  }

  function kelvinToHex(k) {
    if (k <= 2400) return '#ff9d3b';
    if (k <= 2900) return '#ffc96b';
    if (k <= 3500) return '#ffe3a3';
    if (k <= 4500) return '#fff4dc';
    return '#cfe6ff';
  }

  function renderDeviceSheet(dev) {
    const title = document.getElementById('sheet-title');
    const sub = document.getElementById('sheet-sub');
    const body = document.getElementById('sheet-body');
    const rname = ROOM_META[dev.room] ? ROOM_META[dev.room].name : dev.room;
    title.textContent = dev.name;
    sub.textContent = rname + ' · ' + (dev.model || dev.id) + ' · LQI ' + (dev.state.linkquality || 200);

    if (dev.type === 'light') {
      const on = dev.state.state === 'ON';
      const pct = clamp(Number(dev.state.brightness != null ? dev.state.brightness : 78), 0, 100);
      const kel = clamp(Number(dev.state.color_temp || 3200), 2200, 6500);
      const glowHex = kelvinToHex(kel);
      const startDeg = 140;
      const sweepDeg = 260;
      const valDeg = startDeg + sweepDeg * (on ? pct / 100 : 0.02);
      const bgPath = describeArc(112, 104, 82, startDeg, startDeg + sweepDeg);
      const valPath = describeArc(112, 104, 82, startDeg, valDeg);
      const pt = polarToCartesian(112, 104, 82, valDeg);

      body.innerHTML =
        '<div class="bulb-stage" id="bulb-arc-stage" data-dev="' + dev.id + '">' +
          '<div class="bulb-halo" style="background:' + glowHex + ';opacity:' + (on ? (0.18 + pct / 200).toFixed(2) : '0.04') + '"></div>' +
          '<svg viewBox="0 0 224 196">' +
            '<defs><linearGradient id="bGrad" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="52%" stop-color="#f2d24b"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs>' +
            '<path d="' + bgPath + '" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="8" stroke-linecap="round"/>' +
            '<path d="' + valPath + '" fill="none" stroke="url(#bGrad)" stroke-width="8" stroke-linecap="round"/>' +
            '<circle cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="8" fill="#ffffff" stroke="' + glowHex + '" stroke-width="3"/>' +
          '</svg>' +
          '<img src="' + ASSETS.bulb + '" alt="' + esc(dev.name) + '" style="filter:brightness(' + (on ? (0.55 + pct / 145).toFixed(2) : '0.32') + ');opacity:' + (on ? '1' : '0.6') + '" />' +
        '</div>' +
        '<div class="bulb-readout">' + (on ? pct + '%' : "O'chiq") + '<span>' + kel + 'K</span></div>' +
        '<input type="range" min="1" max="100" value="' + pct + '" class="lux-range" style="--val:' + pct + '%" id="sh-light-bright" />' +
        '<div class="big-power-bar">' +
          '<div><strong>' + (on ? 'Yoqilgan' : "O'chirilgan") + '</strong><span>' + (on ? 'Hozir faol · bosib o‘chiring' : 'Yoqish uchun bosing') + '</span></div>' +
          '<label class="gold-switch"><input type="checkbox" id="sh-light-power"' + (on ? ' checked' : '') + ' /><span class="gold-track"></span></label>' +
        '</div>' +
        '<div class="sec-head"><span class="sec-muted">Rang harorati (Kelvin)</span><span class="sec-muted">' + kel + 'K</span></div>' +
        '<div class="swatches">' +
          LIGHT_SWATCHES.map(function (sw) {
            const act = Math.abs(kel - sw.kelvin) < 350 ? ' is-active' : '';
            return '<button type="button" class="swatch' + act + '" style="background:' + sw.color + '" data-kelvin="' + sw.kelvin + '" title="' + sw.name + ' (' + sw.kelvin + 'K)"></button>';
          }).join('') +
        '</div>' +
        '<div class="kelvin-bar"><input type="range" min="2200" max="6500" step="100" value="' + kel + '" class="lux-range" id="sh-light-kelvin" /></div>';

      const br = document.getElementById('sh-light-bright');
      br.addEventListener('input', function () {
        const v = parseInt(br.value, 10);
        br.style.setProperty('--val', v + '%');
        debouncedSend(dev.id, { state: 'ON', brightness: v });
      });
      document.getElementById('sh-light-power').addEventListener('change', function (e) {
        sendCommand(dev.id, { state: e.target.checked ? 'ON' : 'OFF' });
      });
      const kv = document.getElementById('sh-light-kelvin');
      kv.addEventListener('input', function () {
        debouncedSend(dev.id, { state: 'ON', color_temp: parseInt(kv.value, 10) });
      });
      body.querySelectorAll('[data-kelvin]').forEach(function (sw) {
        sw.addEventListener('click', function () {
          sendCommand(dev.id, { state: 'ON', color_temp: parseInt(sw.getAttribute('data-kelvin'), 10) });
        });
      });
      bindArcDrag(document.getElementById('bulb-arc-stage'), dev.id);
      return;
    }

    if (dev.type === 'cover') {
      const pos = clamp(Number(dev.state.position || 0), 0, 100);
      body.innerHTML =
        '<div class="curtain-window" style="height:142px;--open:' + pos + '%" id="sh-curtain-win">' +
          '<div class="curtain-rail"></div><div class="curtain-glass-bars"></div>' +
          '<div class="drape drape-l"></div><div class="drape drape-r"></div>' +
        '</div>' +
        '<div class="bulb-readout" style="margin-top:14px">' + pos + '%<span>' + (pos === 0 ? 'Yopiq' : pos === 100 ? "To'liq ochiq" : 'Ochiq') + '</span></div>' +
        '<input type="range" min="0" max="100" value="' + pos + '" class="lux-range" style="--val:' + pos + '%" id="sh-curtain-range" />' +
        '<div class="remote-grid" style="margin-top:14px">' +
          '<button type="button" class="rem-btn" data-cp="0">Yopish</button>' +
          '<button type="button" class="rem-btn" data-cp="50">Yarmi (50%)</button>' +
          '<button type="button" class="rem-btn is-accent" data-cp="100">Ochish</button>' +
        '</div>' +
        '<pre class="json-box">' + esc(JSON.stringify(dev.state, null, 2)) + '</pre>';
      const rng = document.getElementById('sh-curtain-range');
      rng.addEventListener('input', function () {
        const v = parseInt(rng.value, 10);
        rng.style.setProperty('--val', v + '%');
        document.getElementById('sh-curtain-win').style.setProperty('--open', v + '%');
        debouncedSend(dev.id, { position: v });
      });
      body.querySelectorAll('[data-cp]').forEach(function (b) {
        b.addEventListener('click', function () {
          sendCommand(dev.id, { position: parseInt(b.getAttribute('data-cp'), 10) });
        });
      });
      return;
    }

    if (dev.type === 'tv') {
      const on = dev.state.state === 'ON';
      const sources = ['YouTube', 'HDMI 1', 'HDMI 2', 'TV'];
      body.innerHTML =
        '<div class="tv-thumb-box" style="padding:14px;margin-bottom:12px"><img src="' + ASSETS.tv + '" alt="TV" style="max-height:110px;' + (on ? '' : 'filter:brightness(0.25)') + '" /></div>' +
        '<div class="remote-grid">' +
          '<button type="button" class="rem-btn ' + (on ? 'is-danger' : 'is-accent') + '" id="rem-pwr">' + (on ? "O'chirish" : 'Yoqish') + '</button>' +
          '<button type="button" class="rem-btn" id="rem-mute">' + (dev.state.mute ? 'Ovozni och' : 'Jim (Mute)') + '</button>' +
          '<button type="button" class="rem-btn" id="rem-ch-up">Kanal +</button>' +
          '<button type="button" class="rem-btn" id="rem-vol-dn">Ovoz −</button>' +
          '<button type="button" class="rem-btn" disabled style="opacity:0.8">' + (dev.state.volume || 28) + '%</button>' +
          '<button type="button" class="rem-btn" id="rem-vol-up">Ovoz +</button>' +
        '</div>' +
        '<div class="sec-head" style="margin-top:10px"><span class="sec-muted">Kirish manbasi</span><span class="sec-muted">' + (dev.state.channel || 5) + '-kanal</span></div>' +
        '<div class="src-grid">' +
          sources.map(function (src) {
            return '<button type="button" class="src-btn' + (dev.state.source === src ? ' is-active' : '') + '" data-tv-src="' + src + '">' + src + '</button>';
          }).join('') +
        '</div>';
      document.getElementById('rem-pwr').onclick = function () { sendCommand('tv_living', { state: on ? 'OFF' : 'ON' }); };
      document.getElementById('rem-mute').onclick = function () { sendCommand('tv_living', { mute: !dev.state.mute }); };
      document.getElementById('rem-ch-up').onclick = function () { sendCommand('tv_living', { state: 'ON', channel: (dev.state.channel || 1) + 1 }); };
      document.getElementById('rem-vol-dn').onclick = function () { sendCommand('tv_living', { volume: clamp((dev.state.volume || 28) - 5, 0, 100), mute: false }); };
      document.getElementById('rem-vol-up').onclick = function () { sendCommand('tv_living', { volume: clamp((dev.state.volume || 28) + 5, 0, 100), mute: false }); };
      body.querySelectorAll('[data-tv-src]').forEach(function (b) {
        b.onclick = function () { sendCommand('tv_living', { state: 'ON', source: b.getAttribute('data-tv-src') }); };
      });
      return;
    }

    /* Sensor / Plug diagnostika + Raw JSON */
    body.innerHTML =
      '<div class="set-row"><strong>Qurilma ID</strong><span><code>' + esc(dev.id) + '</code></span></div>' +
      '<div class="set-row"><strong>Zigbee roli</strong><span>' + esc(dev.role || 'end') + ' · parent: ' + esc(dev.parent || 'coordinator') + '</span></div>' +
      '<div class="set-row"><strong>Signal sifati</strong><span style="color:var(--good);font-weight:700">LQI ' + (dev.state.linkquality || 200) + ' / 255</span></div>' +
      (typeof dev.state.battery === 'number' ? '<div class="set-row"><strong>Batareya</strong><span>' + dev.state.battery + '%</span></div>' : '') +
      (dev.id === 'motion_hall' ? '<button type="button" class="shield-cta" style="width:100%;margin:8px 0" id="sh-motion-btn">' + (app.alertActive ? 'Ogohlantirishni yopish' : 'Harakat testini sinash') + '</button>' : '') +
      '<div class="sec-muted" style="margin-top:10px">Raw Zigbee2MQTT holati (JSON):</div>' +
      '<pre class="json-box">' + esc(JSON.stringify(dev.state, null, 2)) + '</pre>';
    const mb = document.getElementById('sh-motion-btn');
    if (mb) mb.onclick = function () { triggerMotionTest(); closeSheet(); };
  }

  function renderSettingsSheet() {
    document.getElementById('sheet-title').textContent = 'Sozlamalar';
    document.getElementById('sheet-sub').textContent = 'Aqilli Uy 3.0 · Lokal Zigbee + AI';
    const body = document.getElementById('sheet-body');
    body.innerHTML =
      '<div class="set-profile">' +
        '<div class="set-ava">AU</div>' +
        '<div><strong style="display:block;font-size:0.9rem">Aqilli Uy · Admin</strong><span style="font-size:0.68rem;color:var(--text-2)">Toshkent · LAN 0.0.0.0:8777</span></div>' +
      '</div>' +
      '<div class="sec-muted" style="margin-bottom:4px">Interfeys mavzusi</div>' +
      '<div class="theme-cards">' +
        '<button type="button" class="tcard' + (app.theme === 'gold' ? ' is-active' : '') + '" data-pick-theme="gold"><i style="background:linear-gradient(135deg,#050605,#f2d24b)"></i>Oltin Tun</button>' +
        '<button type="button" class="tcard' + (app.theme === 'blue' ? ' is-active' : '') + '" data-pick-theme="blue"><i style="background:linear-gradient(135deg,#03060c,#3b82f6)"></i>Moviy Tun</button>' +
        '<button type="button" class="tcard' + (app.theme === 'light' ? ' is-active' : '') + '" data-pick-theme="light"><i style="background:linear-gradient(135deg,#ffffff,#d99b00)"></i>Sopol Tong</button>' +
      '</div>' +
      '<div class="set-row"><strong>Ovozli javob (TTS uz-UZ)</strong><label class="gold-switch"><input type="checkbox" id="sh-tts"' + (app.tts ? ' checked' : '') + ' /><span class="gold-track"></span></label></div>' +
      '<div class="set-row"><strong>Ulanish holati</strong><span>' + (app.mode === 'live' ? 'Jonli WebSocket (/ws)' : 'Oflayn Demo rejimi') + '</span></div>' +
      '<div class="set-row"><strong>Zigbee tarmog‘i</strong><span>Kanal 15 · PAN 0x1A62</span></div>' +
      '<div class="set-row"><strong>AI dvigatel</strong><span>Qoidalar + Ollama qwen2.5:3b</span></div>' +
      '<div class="set-row"><strong>Til / Language</strong><span>O‘zbekcha (lotin / kirill)</span></div>';

    body.querySelectorAll('[data-pick-theme]').forEach(function (b) {
      b.onclick = function () { setTheme(b.getAttribute('data-pick-theme')); };
    });
    document.getElementById('sh-tts').onchange = function (e) {
      app.tts = e.target.checked;
      const pill = document.getElementById('btn-tts-toggle');
      if (pill) pill.classList.toggle('is-on', app.tts);
      toast(app.tts ? 'Ovozli javob yoqildi' : "Ovozli javob o'chirildi");
    };
  }

  function bindArcDrag(el, devId) {
    if (!el) return;
    let dragging = false;
    function updateFromPointer(e) {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height * 0.53;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (deg < 0) deg += 360;
      let rel = (deg - 140 + 360) % 360;
      if (rel > 310) rel = 0;
      const pct = clamp(Math.round((rel / 260) * 100), 1, 100);
      debouncedSend(devId, { state: 'ON', brightness: pct });
    }
    el.addEventListener('pointerdown', function (e) {
      dragging = true;
      el.setPointerCapture(e.pointerId);
      updateFromPointer(e);
    });
    el.addEventListener('pointermove', function (e) {
      if (dragging) updateFromPointer(e);
    });
    el.addEventListener('pointerup', function () { dragging = false; });
  }

  function debouncedSend(devId, payload) {
    if (app.byId[devId]) Object.assign(app.byId[devId].state, payload);
    if (app.sliderTimers[devId]) window.clearTimeout(app.sliderTimers[devId]);
    app.sliderTimers[devId] = window.setTimeout(function () {
      sendCommand(devId, payload);
    }, 90);
  }

  /* SVG Arc Helpers */
  function polarToCartesian(cx, cy, r, deg) {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  }
  function describeArc(cx, cy, r, startDeg, endDeg) {
    const s = polarToCartesian(cx, cy, r, startDeg);
    const e = polarToCartesian(cx, cy, r, endDeg);
    const large = endDeg - startDeg <= 180 ? '0' : '1';
    return 'M ' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + e.x.toFixed(1) + ' ' + e.y.toFixed(1);
  }

  /* ========================================================================
     To'liq Ekranli Jonli Oltin AI Ovoz Orb Oynasi (Web Speech STT uz-UZ)
     ======================================================================== */
  function openVoiceOverlay() {
    const vo = document.getElementById('voice-overlay');
    if (!vo) return;
    vo.hidden = false;
    document.getElementById('voice-status').textContent = 'Tinglamoqda...';
    document.getElementById('voice-reply').textContent = "O'zbek tilida buyruq ayting yoki pastdan tanlang";
    startSpeechRecognition();
  }

  function closeVoiceOverlay() {
    const vo = document.getElementById('voice-overlay');
    if (vo) vo.hidden = true;
    stopSpeechRecognition();
  }

  function startSpeechRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const stage = document.getElementById('voice-orb-stage');
    if (!SR) {
      if (stage) stage.classList.add('is-speaking');
      return;
    }
    try {
      stopSpeechRecognition();
      const rec = new SR();
      rec.lang = 'uz-UZ';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      app.recognition = rec;
      app.voiceListening = true;
      if (stage) stage.classList.add('is-speaking');

      rec.onresult = function (ev) {
        const res = ev.results[ev.results.length - 1];
        const text = res[0].transcript;
        document.getElementById('voice-status').textContent = '«' + text + '»';
        if (res.isFinal) {
          sendChat(text, true);
        }
      };
      rec.onerror = function () {
        document.getElementById('voice-status').textContent = 'Tayyor · Sinov buyrug‘ini tanlang';
      };
      rec.onend = function () {
        app.voiceListening = false;
        if (stage) stage.classList.remove('is-speaking');
      };
      rec.start();
    } catch (_e) {
      /* Sandboxda mikrofon ruxsati yo'q bo'lsa demo chip'lar ishlaydi */
    }
  }

  function stopSpeechRecognition() {
    if (app.recognition) {
      try { app.recognition.stop(); } catch (_e) {}
      app.recognition = null;
    }
    app.voiceListening = false;
  }

  /* ========================================================================
     GLOBAL EVENT DELEGATION & INIT
     ======================================================================== */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      /* Checkbox/label toggle'lar karta ochilishini to'xtatsin */
      if (e.target.closest('.gold-switch')) return;

      const qt = e.target.closest('[data-quick-toggle]');
      if (qt) {
        e.stopPropagation();
        const id = qt.getAttribute('data-quick-toggle');
        const d = app.byId[id];
        if (d) sendCommand(id, { state: d.state.state === 'ON' ? 'OFF' : 'ON' });
        return;
      }

      const cs = e.target.closest('[data-curtain-set]');
      if (cs) {
        e.stopPropagation();
        const parts = cs.getAttribute('data-curtain-set').split(':');
        sendCommand(parts[0], { position: parseInt(parts[1], 10) });
        return;
      }

      const tvv = e.target.closest('[data-tv-vol]');
      if (tvv) {
        e.stopPropagation();
        const delta = parseInt(tvv.getAttribute('data-tv-vol'), 10);
        const cur = Number(app.byId.tv_living.state.volume || 28);
        sendCommand('tv_living', { state: 'ON', volume: clamp(cur + delta, 0, 100), mute: false });
        return;
      }

      const pin = e.target.closest('[data-pin-room]');
      if (pin) {
        selectRoom(pin.getAttribute('data-pin-room'));
        if (window.innerWidth < 1020) {
          setTab('rooms');
          setRoomsView('list');
        }
        return;
      }

      const sr = e.target.closest('[data-select-room]');
      if (sr) {
        selectRoom(sr.getAttribute('data-select-room'));
        return;
      }

      const gtr = e.target.closest('[data-goto-room]');
      if (gtr) {
        selectRoom(gtr.getAttribute('data-goto-room'));
        setTab('rooms');
        setRoomsView('list');
        return;
      }

      const pres = e.target.closest('[data-presence-set]');
      if (pres) {
        setPresence(pres.getAttribute('data-presence-set'));
        return;
      }

      const sc = e.target.closest('[data-scene-run]');
      if (sc) {
        runScene(sc.getAttribute('data-scene-run'));
        return;
      }

      const os = e.target.closest('[data-open-sheet]');
      if (os) {
        openSheet('device', os.getAttribute('data-open-sheet'));
        return;
      }

      const tg = e.target.closest('[data-tab-go]');
      if (tg) {
        const target = tg.getAttribute('data-tab-go');
        /* Mobil markaziy Mic tugmasi: AI tabida qayta bosilsa to'liq Voice Orb ochiladi! */
        if (tg.id === 'dock-ai-btn' && app.tab === 'ai') {
          openVoiceOverlay();
        } else {
          setTab(target);
        }
        return;
      }

      const act = e.target.closest('[data-action]');
      if (act) {
        const a = act.getAttribute('data-action');
        if (a === 'cycle-theme') cycleTheme();
        else if (a === 'open-settings') openSheet('settings');
        else if (a === 'open-log') { setTab('security'); setSecView('log'); }
        return;
      }

      const rv = e.target.closest('[data-rooms-view]');
      if (rv) { setRoomsView(rv.getAttribute('data-rooms-view')); return; }

      const sv = e.target.closest('[data-sec-view]');
      if (sv) { setSecView(sv.getAttribute('data-sec-view')); return; }

      const pb = e.target.closest('[data-period]');
      if (pb) {
        app.statsPeriod = pb.getAttribute('data-period');
        document.querySelectorAll('[data-period]').forEach(function (x) {
          x.classList.toggle('is-active', x === pb);
        });
        renderStats();
        return;
      }

      const lf = e.target.closest('[data-log-cat]');
      if (lf) {
        app.logCat = lf.getAttribute('data-log-cat');
        document.querySelectorAll('[data-log-cat]').forEach(function (x) {
          x.classList.toggle('is-active', x === lf);
        });
        renderLogList();
        return;
      }

      const ch = e.target.closest('[data-chat-send]');
      if (ch) { sendChat(ch.getAttribute('data-chat-send'), false); return; }

      const vd = e.target.closest('[data-voice-demo]');
      if (vd) { sendChat(vd.getAttribute('data-voice-demo'), true); return; }

      const wc = e.target.closest('[data-wc]');
      if (wc) {
        const mode = wc.getAttribute('data-wc');
        document.querySelectorAll('[data-wc]').forEach(function (x) { x.classList.toggle('is-active', x === wc); });
        document.getElementById('wc-day-body').hidden = mode !== 'day';
        document.getElementById('wc-week-body').hidden = mode !== 'week';
        return;
      }

      if (e.target.closest('#vpill-motion')) { triggerMotionTest(); return; }
    });

    /* Switch toggle change events */
    document.addEventListener('change', function (e) {
      const td = e.target.getAttribute('data-toggle-dev');
      if (td && app.byId[td]) {
        sendCommand(td, { state: e.target.checked ? 'ON' : 'OFF' });
        return;
      }
      const rm = e.target.getAttribute('data-room-master');
      if (rm) {
        toggleRoomMaster(rm, e.target.checked);
      }
    });

    /* 60fps jonli parda slayderi */
    document.addEventListener('input', function (e) {
      const cid = e.target.getAttribute('data-curtain-range');
      if (!cid) return;
      const v = parseInt(e.target.value, 10);
      e.target.style.setProperty('--val', v + '%');
      const win = document.querySelector('[data-curtain-win="' + cid + '"]');
      if (win) win.style.setProperty('--open', v + '%');
      const lbl = document.querySelector('[data-curtain-lbl="' + cid + '"]');
      if (lbl) lbl.textContent = v + '%';
      debouncedSend(cid, { position: v });
    });

    /* Direct controls */
    const rb = document.getElementById('rim-banner');
    if (rb) rb.addEventListener('click', function (e) {
      if (e.target.closest('button')) return;
      setTab(app.alertActive ? 'security' : 'ai');
    });
    const ca = document.getElementById('btn-clear-alert');
    if (ca) ca.addEventListener('click', function () { clearAlert(false); });

    const dk = document.getElementById('ai-deck');
    if (dk) dk.addEventListener('click', function () {
      app.deckIndex = (app.deckIndex + 1) % 3;
      renderAiDeck();
    });
    const rr = document.getElementById('btn-refresh-report');
    if (rr) rr.addEventListener('click', requestReport);
    const cr = document.getElementById('btn-chat-report');
    if (cr) cr.addEventListener('click', requestReport);

    const ttsBtn = document.getElementById('btn-tts-toggle');
    if (ttsBtn) ttsBtn.addEventListener('click', function () {
      app.tts = !app.tts;
      ttsBtn.classList.toggle('is-on', app.tts);
      toast(app.tts ? 'Ovozli javob yoqildi' : "Ovozli javob o'chirildi");
    });

    const cf = document.getElementById('chat-form');
    if (cf) cf.addEventListener('submit', function (e) {
      e.preventDefault();
      const inp = document.getElementById('chat-input');
      if (inp.value.trim()) {
        sendChat(inp.value, false);
        inp.value = '';
      }
    });

    const acf = document.getElementById('aside-chat-form');
    if (acf) acf.addEventListener('submit', function (e) {
      e.preventDefault();
      const inp = document.getElementById('aside-chat-input');
      if (inp.value.trim()) {
        sendChat(inp.value, false);
        inp.value = '';
      }
    });

    ['btn-open-voice', 'aside-voice-btn', 'rail-voice-btn'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', openVoiceOverlay);
    });
    document.getElementById('voice-close-btn').addEventListener('click', closeVoiceOverlay);
    document.getElementById('voice-toggle-btn').addEventListener('click', function () {
      document.getElementById('voice-status').textContent = 'Tinglamoqda...';
      startSpeechRecognition();
    });

    document.getElementById('btn-test-motion').addEventListener('click', triggerMotionTest);
    document.getElementById('btn-q-alert').addEventListener('click', triggerMotionTest);
    document.getElementById('btn-permit-join').addEventListener('click', togglePermitJoin);
    document.getElementById('btn-q-permit').addEventListener('click', function () {
      setSecView('mesh');
      togglePermitJoin();
    });

    document.getElementById('sheet-backdrop').addEventListener('click', closeSheet);
    document.getElementById('sheet-close').addEventListener('click', closeSheet);

    /* Pastga surib Bottom Sheet yopish */
    const grab = document.getElementById('sheet-grab');
    let startY = 0;
    grab.addEventListener('pointerdown', function (e) { startY = e.clientY; });
    grab.addEventListener('pointerup', function (e) { if (e.clientY - startY > 45) closeSheet(); });

    /* ESC klavishi */
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeVoiceOverlay();
        closeSheet();
      }
    });

    /* Telefonda ekran yoqilganda WS ni darhol tiklash */
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && !shouldForceDemo()) {
        if (!app.ws || app.ws.readyState !== WebSocket.OPEN) {
          app.wsRetry = 1000;
          connectWS();
        }
      }
    });

    /* Prevyu studiyasi (preview_studio.html) bilan postMessage aloqasi */
    window.addEventListener('message', function (ev) {
      const d = ev.data;
      if (!d || typeof d !== 'object' || !d.aqAction) return;
      const act = d.aqAction;
      const val = d.value;
      if (act === 'theme') setTheme(val);
      else if (act === 'tab') { closeVoiceOverlay(); closeSheet(); setTab(val); }
      else if (act === 'roomsView') { closeVoiceOverlay(); setTab('rooms'); setRoomsView(val); }
      else if (act === 'secView') { closeVoiceOverlay(); setTab('security'); setSecView(val); }
      else if (act === 'presence') setPresence(val);
      else if (act === 'motion') triggerMotionTest();
      else if (act === 'sheet') { closeVoiceOverlay(); if (val === 'settings') openSheet('settings'); else openSheet('device', val); }
      else if (act === 'permit') { closeVoiceOverlay(); setTab('security'); setSecView('mesh'); togglePermitJoin(); }
      else if (act === 'voice') { if (val === false) closeVoiceOverlay(); else openVoiceOverlay(); }
      else if (act === 'chat') { closeVoiceOverlay(); setTab('ai'); sendChat(val, false); }
      else if (act === 'scene') runScene(val);
    });
  }

  /* PWA Service Worker */
  function registerSW() {
    if ('serviceWorker' in navigator && (window.location.protocol === 'http:' || window.location.protocol === 'https:')) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  function init() {
    rebuildIndex();
    document.querySelectorAll('img[data-asset]').forEach(function (img) {
      const key = img.getAttribute('data-asset');
      if (ASSETS[key]) img.setAttribute('src', ASSETS[key]);
    });
    try {
      const saved = window.localStorage.getItem('aq_theme');
      if (saved && THEMES.indexOf(saved) !== -1) setTheme(saved, true);
    } catch (_e) {}
    bindEvents();
    renderAll();
    connectWS();
    registerSW();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
