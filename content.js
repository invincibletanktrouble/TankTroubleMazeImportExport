(function () {
  'use strict';

  if (window.__TT_MAZE_IMPORT_EXPORT_LOADED__) return;
  window.__TT_MAZE_IMPORT_EXPORT_LOADED__ = true;

  const VERSION = '1.2.1';
  const REPO_URL = 'https://github.com/invincibletanktrouble/TankTroubleMazeImportExport';
  const LIBRARY_KEY = 'tt_custom_maze_vault_v1';
  const LANG_KEY = 'tt_maze_lang_v1';
  const CODE_PREFIX = 'TTMAZE1:';

  // Exact TankTrouble CUSTOM_MAZE constants
  const TT_COLOURS = [
    13487565, 8421504, 4013373, 1052688, 8522298,
    15078442, 16740352, 16770586, 7657994, 1024020,
    45982, 1627391, 1015034, 662666, 7151560,
    13385960, 16744644, 9653273, 13807192, 5664262,
  ];
  const MAZE_TILE_SIZE = 200;
  const MAZE_WALL_WIDTH = 16;
  const FLOOR_COLOUR_LIGHTNESS = 0.5;
  const WALL_COLOUR_BRIGHTNESS = 0.8;
  const THUMBNAIL_MARGIN = 0.25;
  const MAX_NAME_LENGTH = 24;
  const PREMIUM_MAX_SLOTS = 20;

  const I18N = {
    en: {
      langBtn: '中文',
      barExport: 'Export Mazes',
      barImport: 'Import Maze',
      barLibrary: (n) => `My Library (${n})`,
      title: 'Maze Creator — Import / Export',
      refresh: 'Refresh',
      tabGame: 'In-Game Mazes',
      tabLibrary: 'My Library',
      tabImport: 'Import Maze',
      noGameMazes: 'No in-game mazes loaded yet. Click "Refresh".',
      currentGameMazes: (n) => `${n} current in-game maze(s)`,
      backupAll: 'Backup All to Library',
      unnamed: '(Unnamed)',
      sizeMeta: (dims, tanks, crates) =>
        `Size: ${dims} • ${tanks} Tank${tanks === 1 ? '' : 's'} • ${crates} Crate${crates === 1 ? '' : 's'}`,
      copyCode: 'Copy Code',
      downloadJson: 'Download .JSON',
      saveToLib: 'Save to Library',
      replaceInGame: 'Replace in game:',
      addAsNew: '+ Add as New Maze (if slot free)',
      exportAll: 'Export All',
      restoreFile: 'Restore File',
      libEmpty: 'Your library is empty. Save mazes from "In-Game Mazes" or add them via "Import Maze".',
      useInGame: 'Use in Game',
      jsonShort: '.JSON',
      delete: 'Delete',
      chooseFile: 'Choose .JSON File',
      pasteHint: 'Or paste a TTMAZE1:... code / JSON below',
      placeholder: 'Paste TTMAZE1:... share code or JSON here...',
      namePlaceholder: 'Maze Name',
      replaceOption: (name, id) => `Replace in game: ${name} (#${id})`,
      saveLibOnly: 'Save to My Library Only',
      readyPreview: (w, h, tanks, crates) =>
        `Ready to Import!\nSize: ${w}×${h} • ${tanks} Tank${tanks === 1 ? '' : 's'} • ${crates} Crate${crates === 1 ? '' : 's'}`,
      importBtn: 'Import Maze',
      madeByPrefix: 'Made by ',
      errEmptyInput: 'Please paste a share code or JSON.',
      errInvalidData: 'No valid TankTrouble maze data found.',
      errInvalidGrid: 'Invalid maze tile grid.',
      errNoPlayerId: 'Player ID not detected. Please reopen Maze Creator.',
      errServer: 'Server error',
      toastRefreshed: (n) => `Refreshed ${n} maze(s)!`,
      toastRefreshFail: (m) => `Refresh failed: ${m}`,
      toastCopied: (name) => (name ? `Copied share code for "${name}"!` : 'Share code copied!'),
      toastJsonDown: 'JSON downloaded!',
      toastSavedLib: (name) => `Saved "${name}" to My Library!`,
      toastAlreadyLib: (name) => `"${name}" is already in My Library.`,
      toastBackupAll: (n) => (n ? `Backed up ${n} new maze(s) to My Library!` : 'All current mazes are already in My Library.'),
      toastLibExported: 'Library backup downloaded!',
      toastNoMazeInFile: 'No mazes found in this file.',
      toastRestored: (n) => `Added ${n} maze(s) to My Library!`,
      toastRestoreFail: (m) => `Restore failed: ${m}`,
      toastLoadedInstant: (name) => `Loaded "${name}" into Maze Creator!`,
      toastLoadedReopen: (name) => `Loaded "${name}"! Reopen Maze Creator to see it.`,
      toastImportedInstant: (name) => `Imported "${name}" into Maze Creator!`,
      toastImportedReopen: (name) => `Imported "${name}"! Reopen Maze Creator to see it.`,
      toastFailed: (m) => `Failed: ${m}`,
      toastImportFail: (m) => `Import failed: ${m}`,
      toastDeleted: 'Deleted from My Library.',
      promptCopy: 'Copy share code:',
    },
    zh: {
      langBtn: 'EN',
      barExport: '导出地图',
      barImport: '导入地图',
      barLibrary: (n) => `我的地图库 (${n})`,
      title: '地图编辑器 — 导入 / 导出',
      refresh: '刷新',
      tabGame: '游戏内地图',
      tabLibrary: '我的地图库',
      tabImport: '导入地图',
      noGameMazes: '暂未加载游戏内地图，请点击“刷新”。',
      currentGameMazes: (n) => `当前游戏内共有 ${n} 张地图`,
      backupAll: '全部备份到地图库',
      unnamed: '（未命名）',
      sizeMeta: (dims, tanks, crates) => `尺寸: ${dims} • ${tanks} 坦克 • ${crates} 武器箱`,
      copyCode: '复制代码',
      downloadJson: '下载 .JSON',
      saveToLib: '存入地图库',
      replaceInGame: '替换游戏内槽位：',
      addAsNew: '+ 新建地图（需有空位）',
      exportAll: '导出全部',
      restoreFile: '导入备份',
      libEmpty: '地图库为空。请从“游戏内地图”保存，或通过“导入地图”添加。',
      useInGame: '载入到游戏',
      jsonShort: '.JSON',
      delete: '删除',
      chooseFile: '选择 .JSON 文件',
      pasteHint: '或在下方粘贴 TTMAZE1:... 分享码 / JSON',
      placeholder: '在此粘贴 TTMAZE1:... 分享码或 JSON...',
      namePlaceholder: '地图名称',
      replaceOption: (name, id) => `替换游戏内地图：${name} (#${id})`,
      saveLibOnly: '仅保存到我的地图库',
      readyPreview: (w, h, tanks, crates) => `可以导入！\n尺寸: ${w}×${h} • ${tanks} 坦克 • ${crates} 武器箱`,
      importBtn: '导入地图',
      madeByPrefix: '作者：',
      errEmptyInput: '请先粘贴分享码或 JSON。',
      errInvalidData: '未找到有效的 TankTrouble 地图数据。',
      errInvalidGrid: '地图网格数据无效。',
      errNoPlayerId: '未检测到玩家 ID，请重新打开地图编辑器。',
      errServer: '服务器错误',
      toastRefreshed: (n) => `已刷新 ${n} 张地图！`,
      toastRefreshFail: (m) => `刷新失败：${m}`,
      toastCopied: (name) => (name ? `已复制“${name}”的分享码！` : '分享码已复制！'),
      toastJsonDown: 'JSON 文件已下载！',
      toastSavedLib: (name) => `已将“${name}”保存到我的地图库！`,
      toastAlreadyLib: (name) => `“${name}”已在我的地图库中。`,
      toastBackupAll: (n) => (n ? `已备份 ${n} 张新地图到我的地图库！` : '当前所有地图都已在地图库中。'),
      toastLibExported: '地图库备份已下载！',
      toastNoMazeInFile: '文件中未找到任何地图。',
      toastRestored: (n) => `已向地图库添加 ${n} 张地图！`,
      toastRestoreFail: (m) => `恢复失败：${m}`,
      toastLoadedInstant: (name) => `已将“${name}”载入地图编辑器！`,
      toastLoadedReopen: (name) => `已载入“${name}”！重新打开地图编辑器即可查看。`,
      toastImportedInstant: (name) => `已将“${name}”导入地图编辑器！`,
      toastImportedReopen: (name) => `已导入“${name}”！重新打开地图编辑器即可查看。`,
      toastFailed: (m) => `操作失败：${m}`,
      toastImportFail: (m) => `导入失败：${m}`,
      toastDeleted: '已从我的地图库删除。',
      promptCopy: '复制分享码：',
    },
  };

  function getSavedLang() {
    try {
      return localStorage.getItem(LANG_KEY) === 'zh' ? 'zh' : 'en';
    } catch (_) {
      return 'en';
    }
  }

  const state = {
    lang: getSavedLang(),
    playerId: null,
    slotLimit: null,
    ajaxHeaders: { 'Content-Type': 'application/json' },
    gameMazes: [],
    activeTab: 'game',
    pendingImport: null,
    modalOpen: false,
    mazeMenuArmed: false,
    armedAt: 0,
    barVisible: false,
    lastPointerEl: null,
    lastPointerAt: 0,
    mazeTriggerEl: null,
  };

  function t(key, ...args) {
    const dict = I18N[state.lang] || I18N.en;
    const val = dict[key];
    return typeof val === 'function' ? val(...args) : val;
  }

  function toggleLang() {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    try {
      localStorage.setItem(LANG_KEY, state.lang);
    } catch (_) {}
    updateStaticLabels();
    if (state.modalOpen) renderBody();
  }

  function setActivePlayerId(newId) {
    const id = newId ? String(newId) : null;
    if (id && id !== state.playerId) {
      state.playerId = id;
      state.slotLimit = null;
    }
  }

  function detectSlotLimit() {
    const txt = document.body ? document.body.innerText || '' : '';
    if (/premium membership is required to make more/i.test(txt)) {
      state.slotLimit = state.gameMazes.length || 3;
    } else if (state.gameMazes.length >= PREMIUM_MAX_SLOTS) {
      state.slotLimit = PREMIUM_MAX_SLOTS;
    } else if (state.slotLimit !== null && state.gameMazes.length > state.slotLimit) {
      state.slotLimit = null;
    }
  }

  function hasFreeSlot() {
    detectSlotLimit();
    const limit = state.slotLimit ?? PREMIUM_MAX_SLOTS;
    return state.gameMazes.length < limit;
  }

  document.addEventListener('pointerdown', (e) => {
    const target = e.target;
    if (!target || !(target instanceof Element)) return;
    if (target.closest('#tt-maze-bar') || target.closest('#tt-maze-backdrop')) return;
    state.lastPointerEl = target;
    state.lastPointerAt = Date.now();
  }, true);

  // --- Hook window.fetch to detect Maze Creator calls & playerId ---
  const PLAYER_ID_METHODS = new Set([
    'tanktrouble.customMaze.getMazes',
    'tanktrouble.customMaze.saveMaze',
    'tanktrouble.customMaze.deleteMaze',
  ]);

  const origFetch = window.fetch;
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    let reqJson = null;

    if (url.includes('/ajax/') && init && typeof init.body === 'string') {
      try {
        reqJson = JSON.parse(init.body);
        if (reqJson && PLAYER_ID_METHODS.has(reqJson.method)) {
          if (init.headers) {
            if (init.headers instanceof Headers) {
              const h = {};
              init.headers.forEach((v, k) => { h[k] = v; });
              state.ajaxHeaders = h;
            } else if (typeof init.headers === 'object') {
              state.ajaxHeaders = { ...init.headers };
            }
          }
          if (Array.isArray(reqJson.params) && reqJson.params[0]) {
            setActivePlayerId(reqJson.params[0]);
          }
        }
      } catch (_) {}
    }

    const res = await origFetch.apply(this, arguments);

    if (reqJson && reqJson.method === 'tanktrouble.customMaze.getMazes') {
      state.mazeMenuArmed = true;
      state.armedAt = Date.now();
      if (state.lastPointerEl && Date.now() - state.lastPointerAt < 900) {
        const tag = state.lastPointerEl.tagName;
        if (tag !== 'CANVAS' && tag !== 'BODY' && tag !== 'HTML') {
          state.mazeTriggerEl = state.lastPointerEl;
        }
      }
      res.clone().json().then((json) => {
        const list = json?.result?.data?.mazes;
        if (Array.isArray(list)) {
          state.gameMazes = list;
          updateStaticLabels();
          if (state.modalOpen) renderBody();
        }
        setTimeout(() => { syncVisibility(); detectSlotLimit(); }, 150);
        setTimeout(() => { syncVisibility(); detectSlotLimit(); }, 450);
      }).catch(() => {});
    }

    return res;
  };

  // --- Official TankTrouble Sprite Loader (Zero-404 Passive Capture) ---
  const spriteBank = {
    tank: null,
    crate: null,
    floors: [null, null],
  };

  function captureSprite(url, existingImg) {
    if (typeof url !== 'string' || !url) return;
    let slot = null;
    if (/tankSpawn/i.test(url)) slot = 'tank';
    else if (/crateSpawn/i.test(url)) slot = 'crate';
    else if (/floor0-0/i.test(url)) slot = 'floor0';
    else if (/floor0-1/i.test(url)) slot = 'floor1';
    if (!slot) return;

    const current =
      slot === 'tank' ? spriteBank.tank :
      slot === 'crate' ? spriteBank.crate :
      slot === 'floor0' ? spriteBank.floors[0] :
      spriteBank.floors[1];
    if (current && current.naturalWidth > 0) return;

    const img = existingImg || new Image();
    if (!existingImg) img.src = url;

    if (slot === 'tank') spriteBank.tank = img;
    else if (slot === 'crate') spriteBank.crate = img;
    else if (slot === 'floor0') spriteBank.floors[0] = img;
    else if (slot === 'floor1') spriteBank.floors[1] = img;
  }

  // Passively capture the exact hashed/CDN URLs TankTrouble itself loads
  try {
    const imgSrcDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (imgSrcDesc && imgSrcDesc.set && imgSrcDesc.get) {
      Object.defineProperty(HTMLImageElement.prototype, 'src', {
        configurable: true,
        enumerable: imgSrcDesc.enumerable,
        get() {
          return imgSrcDesc.get.call(this);
        },
        set(val) {
          imgSrcDesc.set.call(this, val);
          if (typeof val === 'string' && /tankSpawn|crateSpawn|floor0-[01]/i.test(val)) {
            captureSprite(val, this);
          }
        },
      });
    }
  } catch (_) {}

  function scanLoadedResources() {
    try {
      const entries = performance.getEntriesByType('resource');
      for (let i = entries.length - 1; i >= 0; i--) {
        const name = entries[i].name;
        if (/tankSpawn|crateSpawn|floor0-[01]/i.test(name)) {
          captureSprite(name);
        }
      }
    } catch (_) {}
  }

  function ensureSpritesLoaded() {
    scanLoadedResources();
    const imgs = [spriteBank.tank, spriteBank.crate, ...spriteBank.floors].filter(Boolean);
    const pending = imgs
      .filter((img) => !img.complete)
      .map((img) => new Promise((res) => {
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
      }));
    return pending.length ? Promise.all(pending).then(() => spriteBank) : Promise.resolve(spriteBank);
  }

  // --- Detect whether Maze Creator overlay is open ---
  function isNodeVisible(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) {
      return false;
    }
    const r = el.getBoundingClientRect();
    return r.width > 10 && r.height > 10;
  }

  function isInsideIgnoredArea(el) {
    return !!(
      el.closest('#tt-maze-bar') ||
      el.closest('#tt-maze-backdrop') ||
      el.closest('#chat') ||
      el.closest('.chat') ||
      el.closest('[class*="chat"]')
    );
  }

  function findMazeOverlayElement() {
    const candidates = document.querySelectorAll(
      '#overlay, .overlay, [id*="overlay" i], [class*="overlay" i], [id*="maze" i], [class*="maze" i], .modal'
    );
    let fallbackOverlay = null;

    for (const el of candidates) {
      if (isInsideIgnoredArea(el) || !isNodeVisible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 220 || r.height < 160) continue;

      fallbackOverlay = fallbackOverlay || el;
      const txt = el.textContent || '';
      if (/Max\s+\d+\s+tanks|Maze fits max|You have made \d+ mazes|premium membership is required to make more/i.test(txt)) {
        return el;
      }
    }

    if (state.mazeMenuArmed) {
      if (fallbackOverlay) return fallbackOverlay;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const val = node.nodeValue || '';
        if (/Max\s+\d+\s+tanks|Maze fits max|You have made \d+ mazes|premium membership is required/i.test(val)) {
          const parent = node.parentElement;
          if (parent && !isInsideIgnoredArea(parent) && isNodeVisible(parent)) {
            return parent;
          }
        }
      }
      if (Date.now() - state.armedAt < 1200) return document.body;
      state.mazeMenuArmed = false;
    }

    return null;
  }

  function syncVisibility() {
    if (!barEl) return;
    const open = !!findMazeOverlayElement();
    if (open !== state.barVisible) {
      state.barVisible = open;
      barEl.style.display = open ? 'flex' : 'none';
      updateStaticLabels();
      if (open) {
        ensureSpritesLoaded();
        setTimeout(detectSlotLimit, 300);
      }
      if (!open && state.modalOpen) closeModal();
    }
  }

  async function tryInstantRefresh() {
    try {
      const overlayEl = findMazeOverlayElement();
      const trigger = state.mazeTriggerEl;

      if (overlayEl && trigger && trigger.isConnected) {
        const closeSelectors = [
          '.close',
          '.closeButton',
          '[class*="close" i]',
          '[id*="close" i]',
          'button[aria-label*="close" i]',
        ];
        let closeBtn = null;
        for (const sel of closeSelectors) {
          const found = overlayEl.querySelector(sel);
          if (found && isNodeVisible(found)) {
            closeBtn = found;
            break;
          }
        }

        if (closeBtn) {
          closeModal();
          closeBtn.click();
          await new Promise((r) => setTimeout(r, 180));
          trigger.click();
          return true;
        }
      }

      const om = window.OverlayManager || (window.TankTrouble && window.TankTrouble.OverlayManager);
      if (om && typeof om.popOverlay === 'function' && typeof om.pushOverlay === 'function') {
        const stack = om.overlays || om._overlays || om.overlayStack;
        const current = Array.isArray(stack) && stack.length ? stack[stack.length - 1] : null;
        if (current) {
          closeModal();
          om.popOverlay(true, false);
          await new Promise((r) => setTimeout(r, 120));
          om.pushOverlay(current, {});
          return true;
        }
      }
    } catch (_) {}
    return false;
  }

  // --- Helpers: Base64, Library storage, Validation ---
  function toBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function fromBase64(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function loadLibrary() {
    try {
      const raw = localStorage.getItem(LIBRARY_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveLibrary(list) {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
    updateStaticLabels();
  }

  function mazeFingerprint(name, data) {
    return `${name || ''}::${JSON.stringify(data || {})}`;
  }

  function addToLibraryUnique(name, data) {
    const lib = loadLibrary();
    const fp = mazeFingerprint(name, data);
    if (lib.some((item) => mazeFingerprint(item.name, item.data) === fp)) {
      return false;
    }
    lib.unshift({
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: name || 'Untitled',
      savedAt: new Date().toISOString(),
      data,
    });
    saveLibrary(lib);
    return true;
  }

  function encodeShareCode(name, data) {
    return CODE_PREFIX + toBase64(JSON.stringify({ v: 1, name: name || 'Untitled', data }));
  }

  function parseMazeInput(rawText) {
    const text = (rawText || '').trim();
    if (!text) throw new Error(t('errEmptyInput'));

    const obj = text.startsWith(CODE_PREFIX)
      ? JSON.parse(fromBase64(text.slice(CODE_PREFIX.length).trim()))
      : JSON.parse(text);

    let name = 'Imported Maze';
    let data = null;

    if (obj && obj.data && Array.isArray(obj.data.tiles)) {
      name = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : name;
      data = obj.data;
    } else if (obj && Array.isArray(obj.tiles)) {
      name = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : name;
      data = obj;
    } else {
      throw new Error(t('errInvalidData'));
    }

    if (!Array.isArray(data.tiles) || !data.tiles.length || !Array.isArray(data.tiles[0])) {
      throw new Error(t('errInvalidGrid'));
    }

    return {
      name,
      data: {
        tiles: data.tiles,
        tankSpawns: Array.isArray(data.tankSpawns) ? data.tankSpawns : [],
        crateSpawns: Array.isArray(data.crateSpawns) ? data.crateSpawns : [],
        colours: Array.isArray(data.colours) ? data.colours : [],
        floorImages: Array.isArray(data.floorImages) ? data.floorImages : [],
      },
    };
  }

  function detectPlayerId() {
    try {
      if (window.Users && typeof window.Users.getAuthenticatedPlayerIds === 'function') {
        const ids = window.Users.getAuthenticatedPlayerIds().map(String);
        if (ids.length) {
          if (state.playerId && ids.includes(state.playerId)) return state.playerId;
          setActivePlayerId(ids[0]);
          return state.playerId;
        }
      }
    } catch (_) {}
    return state.playerId || null;
  }

  // --- API Calls ---
  async function rpcCall(method, params) {
    const res = await origFetch('/ajax/', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...state.ajaxHeaders },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method,
        id: Date.now() % 100000,
        params,
      }),
    });
    const json = await res.json();
    if (!json || !json.result || json.result.result !== true) {
      throw new Error(json?.result?.message || json?.error?.message || t('errServer'));
    }
    return json.result.data;
  }

  async function refreshGameMazes(silent = false) {
    const pid = detectPlayerId();
    if (!pid) {
      if (!silent) toast(t('errNoPlayerId'), true);
      return false;
    }
    try {
      const data = await rpcCall('tanktrouble.customMaze.getMazes', [pid]);
      state.gameMazes = Array.isArray(data?.mazes) ? data.mazes : [];
      detectSlotLimit();
      updateStaticLabels();
      if (!silent) toast(t('toastRefreshed', state.gameMazes.length));
      if (state.modalOpen) renderBody();
      return true;
    } catch (e) {
      if (!silent) toast(t('toastRefreshFail', e.message), true);
      return false;
    }
  }

  async function saveMazeToGame(mazeId, name, data) {
    const pid = detectPlayerId();
    if (!pid) throw new Error(t('errNoPlayerId'));
    const cleanName = (name || 'Maze').slice(0, MAX_NAME_LENGTH);
    try {
      const out = await rpcCall('tanktrouble.customMaze.saveMaze', [pid, mazeId, cleanName, data]);
      if (mazeId === null && state.slotLimit !== null && state.gameMazes.length + 1 > state.slotLimit) {
        state.slotLimit = null;
      }
      await refreshGameMazes(true);
      return out;
    } catch (e) {
      if (mazeId === null && /premium|limit|max|more/i.test(e.message || '')) {
        state.slotLimit = state.gameMazes.length || 3;
        if (state.modalOpen) renderBody();
      }
      throw e;
    }
  }

  // --- Exact TankTrouble Thumbnail Renderer (Pixel-for-Pixel Match) ---
  function mapChannels(colourId, fn) {
    const base = TT_COLOURS[(colourId || 1) - 1] ?? TT_COLOURS[0];
    const r = Math.min(255, Math.max(0, Math.round(fn((base >> 16) & 255))));
    const g = Math.min(255, Math.max(0, Math.round(fn((base >> 8) & 255))));
    const b = Math.min(255, Math.max(0, Math.round(fn(base & 255))));
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  }

  function getFloorCss(colourId) {
    return mapChannels(colourId, (c) => c + (255 - c) * FLOOR_COLOUR_LIGHTNESS);
  }

  function getWallCss(colourId) {
    return mapChannels(colourId, (c) => c * WALL_COLOUR_BRIGHTNESS);
  }

  function isTilePresent(tiles, x, y) {
    return x >= 0 && x < tiles.length && y >= 0 && y < tiles[0].length && tiles[x]?.[y]?.[0] === 1;
  }

  function hasTopWall(tiles, x, y) {
    const cur = isTilePresent(tiles, x, y);
    const up = isTilePresent(tiles, x, y - 1);
    return cur !== up || (cur && tiles[x]?.[y]?.[1] === 1);
  }

  function hasLeftWall(tiles, x, y) {
    const cur = isTilePresent(tiles, x, y);
    const left = isTilePresent(tiles, x - 1, y);
    return cur !== left || (cur && tiles[x]?.[y]?.[2] === 1);
  }

  function drawSpawnExact(ctx, type, x, y) {
    const img = spriteBank[type];
    const seed = ((x * 73856093) ^ (y * 19349663) ^ (type === 'tank' ? 19 : 97)) >>> 0;
    const angle = ((seed % 360) * Math.PI) / 180;

    ctx.save();
    ctx.translate(x + 0.5, y + 0.5);
    ctx.rotate(angle);

    if (img && img.naturalWidth > 0) {
      const w = img.naturalWidth / MAZE_TILE_SIZE;
      const h = img.naturalHeight / MAZE_TILE_SIZE;
      const centreY = type === 'tank' ? 0.56 : 0.5;
      ctx.drawImage(img, -w / 2, -h * centreY, w, h);
    } else if (type === 'tank') {
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(-0.22, -0.18, 0.44, 0.36);
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(-0.04, -0.32, 0.08, 0.24);
    } else {
      ctx.fillStyle = '#2563eb';
      ctx.fillRect(-0.18, -0.18, 0.36, 0.36);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.04;
      ctx.strokeRect(-0.14, -0.14, 0.28, 0.28);
    }

    ctx.restore();
  }

  function renderMazeToCanvas(canvas, data) {
    const tiles = data?.tiles;
    if (!Array.isArray(tiles) || !tiles.length || !Array.isArray(tiles[0])) return;

    const ctx = canvas.getContext('2d');
    const cols = tiles.length;
    const rows = tiles[0].length;
    const margin = 2 * THUMBNAIL_MARGIN;
    const scale = Math.min(canvas.width / (cols + margin), canvas.height / (rows + margin));

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, (canvas.width - cols * scale) / 2, (canvas.height - rows * scale) / 2);

    const colours = Array.isArray(data.colours) ? data.colours : [];
    const floorImages = Array.isArray(data.floorImages) ? data.floorImages : [];
    const overlap = 1 / scale;

    // 1. Floors + Official TankTrouble floor texture multiply pass
    for (let h = 0; h < cols; ++h) {
      for (let m = 0; m < rows; ++m) {
        if (!isTilePresent(tiles, h, m)) continue;
        const dx = isTilePresent(tiles, h + 1, m) ? overlap : 0;
        const dy = isTilePresent(tiles, h, m + 1) ? overlap : 0;
        const cid = colours[h]?.[m]?.[0] || 1;

        ctx.fillStyle = getFloorCss(cid);
        ctx.fillRect(h, m, 1 + dx, 1 + dy);

        const fImg = spriteBank.floors[floorImages[h]?.[m] ?? 0];
        if (fImg && fImg.naturalWidth > 0) {
          ctx.globalCompositeOperation = 'multiply';
          ctx.drawImage(fImg, h, m, 1 + dx, 1 + dy);
          ctx.globalCompositeOperation = 'source-over';
        }
      }
    }

    // 2. Official Tank & Crate Spawns
    if (Array.isArray(data.tankSpawns)) {
      for (const sp of data.tankSpawns) {
        if (typeof sp?.x === 'number' && typeof sp?.y === 'number') {
          drawSpawnExact(ctx, 'tank', sp.x, sp.y);
        }
      }
    }
    if (Array.isArray(data.crateSpawns)) {
      for (const sp of data.crateSpawns) {
        if (typeof sp?.x === 'number' && typeof sp?.y === 'number') {
          drawSpawnExact(ctx, 'crate', sp.x, sp.y);
        }
      }
    }

    // 3. Exact Walls (MAZE_WALL_WIDTH / MAZE_TILE_SIZE / 2 = 0.04)
    const r = MAZE_WALL_WIDTH / MAZE_TILE_SIZE / 2;
    for (let h = 0; h <= cols; ++h) {
      for (let m = 0; m <= rows; ++m) {
        if (h < cols && hasTopWall(tiles, h, m)) {
          const cid = colours[h]?.[m]?.[1] || colours[h]?.[m]?.[0] || colours[h]?.[m - 1]?.[0] || 1;
          ctx.fillStyle = getWallCss(cid);
          ctx.fillRect(h - r, m - r, 1 + 2 * r, 2 * r);
        }
        if (m < rows && hasLeftWall(tiles, h, m)) {
          const cid = colours[h]?.[m]?.[2] || colours[h]?.[m]?.[0] || colours[h - 1]?.[m]?.[0] || 1;
          ctx.fillStyle = getWallCss(cid);
          ctx.fillRect(h - r, m - r, 2 * r, 1 + 2 * r);
        }
      }
    }
  }

  function createPreviewCanvas(data, cssWidth = 152, cssHeight = 96) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const wrap = document.createElement('div');
    wrap.className = 'tt-m-preview-wrap';
    wrap.style.width = `${cssWidth}px`;
    wrap.style.height = `${cssHeight}px`;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.cssText = `width:${cssWidth}px;height:${cssHeight}px;display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.22));`;
    wrap.appendChild(canvas);

    renderMazeToCanvas(canvas, data);
    ensureSpritesLoaded().then(() => {
      if (canvas.isConnected) renderMazeToCanvas(canvas, data);
    });

    return wrap;
  }

  function downloadJson(filename, obj) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function copyText(str, msg) {
    try {
      await navigator.clipboard.writeText(str);
      toast(msg || t('toastCopied', ''));
    } catch (_) {
      prompt(t('promptCopy'), str);
    }
  }

  // --- UI ---
  let barEl, barExpBtn, barImpBtn, barLibBtn, barLangBtn;
  let backdropEl, titleEl, refreshBtn, modalLangBtn, bodyEl, toastEl, creditPrefixEl;
  let tabBtns = {};

  function toast(msg, isErr = false) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.style.background = isErr ? '#d32f2f' : '#2e7d32';
    toastEl.style.borderColor = isErr ? '#9a1b1b' : '#1b5e20';
    toastEl.style.opacity = '1';
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => { toastEl.style.opacity = '0'; }, 3500);
  }

  function updateStaticLabels() {
    if (barExpBtn) barExpBtn.textContent = t('barExport');
    if (barImpBtn) barImpBtn.textContent = t('barImport');
    if (barLibBtn) barLibBtn.textContent = t('barLibrary', loadLibrary().length);
    if (barLangBtn) barLangBtn.textContent = t('langBtn');
    if (titleEl) titleEl.textContent = t('title');
    if (refreshBtn) refreshBtn.textContent = t('refresh');
    if (modalLangBtn) modalLangBtn.textContent = t('langBtn');
    if (creditPrefixEl) creditPrefixEl.textContent = t('madeByPrefix');
    if (tabBtns.game) tabBtns.game.textContent = t('tabGame');
    if (tabBtns.library) tabBtns.library.textContent = t('tabLibrary');
    if (tabBtns.import) tabBtns.import.textContent = t('tabImport');
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      #tt-maze-bar {
        position: fixed; top: 8px; left: 50%; transform: translateX(-50%);
        z-index: 99998; display: none; gap: 7px; align-items: center;
        flex-wrap: nowrap; white-space: nowrap;
        padding: 5px 9px; border-radius: 9px;
        background: rgba(245, 246, 248, 0.96);
        border: 3px solid #bfc6d0;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.42);
        font-family: 'TankTrouble', 'Arial Rounded MT Bold', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
      }
      .tt-btn {
        cursor: pointer; border-radius: 7px; padding: 6px 12px;
        font-family: 'Arial Rounded MT Bold', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
        font-size: 13px; font-weight: 800; letter-spacing: 0.2px;
        white-space: nowrap; flex-shrink: 0;
        transition: transform 0.08s ease, filter 0.12s ease;
        user-select: none;
      }
      .tt-btn:hover { filter: brightness(1.06); }
      .tt-btn:active { transform: translateY(1px); }
      .tt-btn-blue {
        background: linear-gradient(180deg, #3a96ec 0%, #1c72c9 100%);
        border: 2px solid #155aa1; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0,0,0,0.35);
        box-shadow: 0 2px 0 #11477f;
      }
      .tt-btn-grey {
        background: linear-gradient(180deg, #ffffff 0%, #e1e5eb 100%);
        border: 2px solid #b5bec9; color: #2b323b;
        box-shadow: 0 2px 0 #9aa4b2;
      }
      .tt-btn-red {
        background: linear-gradient(180deg, #f45151 0%, #d32f2f 100%);
        border: 2px solid #a81d1d; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0,0,0,0.35);
        box-shadow: 0 2px 0 #8a1616;
      }
      .tt-btn-sm { padding: 5px 10px; font-size: 12px; }
      #tt-maze-backdrop {
        position: fixed; inset: 0; z-index: 99999;
        background: rgba(0, 0, 0, 0.58);
        display: none; align-items: center; justify-content: center;
        font-family: Arial, Helvetica, 'PingFang SC', 'Microsoft YaHei', sans-serif; color: #2b3036;
      }
      #tt-maze-modal {
        width: min(680px, 94vw); max-height: 85vh;
        background: #f0f2f5; border: 4px solid #c3c9d1; border-radius: 12px;
        display: flex; flex-direction: column; overflow: hidden;
        box-shadow: 0 18px 50px rgba(0, 0, 0, 0.55);
      }
      .tt-m-header {
        display: flex; align-items: center; justify-content: space-between;
        padding: 12px 16px;
        background: linear-gradient(180deg, #ffffff 0%, #e4e8ee 100%);
        border-bottom: 2px solid #c8cfd8;
      }
      .tt-m-title {
        font-family: 'TankTrouble', 'Arial Rounded MT Bold', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
        font-size: 17px; font-weight: 800; color: #2c343e; letter-spacing: 0.3px;
      }
      .tt-m-close {
        width: 30px; height: 30px; padding: 0; border-radius: 6px;
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 16px; line-height: 1;
      }
      .tt-m-tabs {
        display: flex; gap: 8px; padding: 10px 16px;
        background: #e6eaef; border-bottom: 2px solid #cfd5de;
      }
      .tt-m-tab {
        padding: 7px 14px; border-radius: 7px; cursor: pointer;
        background: #ffffff; border: 2px solid #c2c9d3; color: #3c4550;
        font-family: 'Arial Rounded MT Bold', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
        font-size: 13px; font-weight: 800; white-space: nowrap;
      }
      .tt-m-tab.active {
        background: linear-gradient(180deg, #3a96ec 0%, #1c72c9 100%);
        border-color: #155aa1; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0,0,0,0.3);
      }
      .tt-m-body {
        padding: 14px 16px; overflow-y: auto; flex: 1;
        display: flex; flex-direction: column; gap: 10px;
      }
      .tt-m-footer {
        display: flex; align-items: center; justify-content: space-between;
        padding: 8px 16px;
        background: #e6eaef; border-top: 2px solid #cfd5de;
        font-size: 12px; color: #5a6470; font-weight: 700;
      }
      .tt-m-credit a {
        color: #1c72c9; text-decoration: none; font-weight: 800;
      }
      .tt-m-credit a:hover { text-decoration: underline; }
      .tt-m-card {
        display: flex; gap: 14px; align-items: center; padding: 10px;
        background: #ffffff; border: 2px solid #d1d7e0; border-radius: 9px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.06);
      }
      .tt-m-preview-wrap {
        flex-shrink: 0; border-radius: 7px;
        background: #e8edf3; border: 1.5px solid #d3dae4;
        display: flex; align-items: center; justify-content: center;
        overflow: hidden;
      }
      .tt-m-info { flex: 1; min-width: 0; }
      .tt-m-name {
        font-family: 'Arial Rounded MT Bold', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
        font-size: 15px; font-weight: 800; color: #222830;
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .tt-m-meta { font-size: 12px; color: #646e7a; margin-top: 2px; font-weight: 600; }
      .tt-m-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      .tt-m-input, .tt-m-select, .tt-m-textarea {
        width: 100%; box-sizing: border-box;
        background: #ffffff; color: #222830;
        border: 2px solid #c2c9d3; border-radius: 7px;
        padding: 8px 10px; font-size: 13px; font-weight: 600;
      }
      .tt-m-input:focus, .tt-m-select:focus, .tt-m-textarea:focus {
        outline: none; border-color: #1c72c9;
      }
      .tt-m-textarea {
        min-height: 92px; font-family: ui-monospace, monospace; font-size: 12px; resize: vertical;
      }
      .tt-m-note {
        padding: 12px; background: #ffffff; border: 2px dashed #c2c9d3;
        border-radius: 8px; font-size: 13px; color: #525c68; text-align: center;
      }
      #tt-maze-toast {
        position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
        z-index: 100000; padding: 9px 16px; border-radius: 8px; color: #fff;
        border: 2px solid #1b5e20; font: 700 13px Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
        opacity: 0; pointer-events: none; transition: opacity 0.2s ease;
        box-shadow: 0 6px 18px rgba(0,0,0,0.4);
      }
    `;
    document.head.appendChild(style);
  }

  function makeBtn(label, variant, onClick, small = false) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `tt-btn tt-btn-${variant}` + (small ? ' tt-btn-sm' : '');
    b.textContent = label;
    b.addEventListener('click', onClick);
    return b;
  }

  function openModal(tab) {
    state.activeTab = tab;
    state.modalOpen = true;
    backdropEl.style.display = 'flex';
    ensureSpritesLoaded();
    detectSlotLimit();
    updateStaticLabels();
    renderBody();
  }

  function closeModal() {
    state.modalOpen = false;
    if (backdropEl) backdropEl.style.display = 'none';
  }

  function buildUI() {
    if (barEl) return;
    injectStyles();

    barEl = document.createElement('div');
    barEl.id = 'tt-maze-bar';

    barExpBtn = makeBtn(t('barExport'), 'blue', () => openModal('game'));
    barImpBtn = makeBtn(t('barImport'), 'blue', () => openModal('import'));
    barLibBtn = makeBtn(t('barLibrary', loadLibrary().length), 'grey', () => openModal('library'));
    barLangBtn = makeBtn(t('langBtn'), 'grey', toggleLang);

    barEl.append(barExpBtn, barImpBtn, barLibBtn, barLangBtn);
    document.body.appendChild(barEl);

    backdropEl = document.createElement('div');
    backdropEl.id = 'tt-maze-backdrop';
    backdropEl.addEventListener('click', (e) => {
      if (e.target === backdropEl) closeModal();
    });

    const modal = document.createElement('div');
    modal.id = 'tt-maze-modal';

    const header = document.createElement('div');
    header.className = 'tt-m-header';

    titleEl = document.createElement('div');
    titleEl.className = 'tt-m-title';
    titleEl.textContent = t('title');

    const hRight = document.createElement('div');
    hRight.style.cssText = 'display:flex;gap:8px;align-items:center;';
    modalLangBtn = makeBtn(t('langBtn'), 'grey', toggleLang, true);
    refreshBtn = makeBtn(t('refresh'), 'grey', () => refreshGameMazes(false), true);

    const closeBtn = makeBtn('✕', 'red', closeModal);
    closeBtn.classList.add('tt-m-close');
    hRight.append(modalLangBtn, refreshBtn, closeBtn);
    header.append(titleEl, hRight);

    const tabs = document.createElement('div');
    tabs.className = 'tt-m-tabs';
    [
      ['game', 'tabGame'],
      ['library', 'tabLibrary'],
      ['import', 'tabImport'],
    ].forEach(([key, i18nKey]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tt-m-tab';
      b.textContent = t(i18nKey);
      b.addEventListener('click', () => {
        state.activeTab = key;
        renderBody();
      });
      tabBtns[key] = b;
      tabs.appendChild(b);
    });

    bodyEl = document.createElement('div');
    bodyEl.className = 'tt-m-body';

    const footer = document.createElement('div');
    footer.className = 'tt-m-footer';

    const verEl = document.createElement('span');
    verEl.textContent = `v${VERSION}`;

    const creditEl = document.createElement('span');
    creditEl.className = 'tt-m-credit';
    creditPrefixEl = document.createElement('span');
    creditPrefixEl.textContent = t('madeByPrefix');
    const authorLink = document.createElement('a');
    authorLink.href = REPO_URL;
    authorLink.target = '_blank';
    authorLink.rel = 'noopener noreferrer';
    authorLink.textContent = 'Invincible';
    creditEl.append(creditPrefixEl, authorLink);

    footer.append(verEl, creditEl);

    modal.append(header, tabs, bodyEl, footer);
    backdropEl.appendChild(modal);
    document.body.appendChild(backdropEl);

    toastEl = document.createElement('div');
    toastEl.id = 'tt-maze-toast';
    document.body.appendChild(toastEl);

    const obs = new MutationObserver(() => syncVisibility());
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    setInterval(syncVisibility, 400);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.modalOpen) closeModal();
    });
  }

  function renderBody() {
    if (!bodyEl) return;
    Object.entries(tabBtns).forEach(([k, btn]) => {
      btn.classList.toggle('active', k === state.activeTab);
    });
    bodyEl.innerHTML = '';

    if (state.activeTab === 'game') renderGameTab();
    else if (state.activeTab === 'library') renderLibraryTab();
    else renderImportTab();
  }

  function renderGameTab() {
    if (!state.gameMazes.length) {
      const n = document.createElement('div');
      n.className = 'tt-m-note';
      n.textContent = t('noGameMazes');
      bodyEl.appendChild(n);
      return;
    }

    const topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';
    const countTxt = document.createElement('span');
    countTxt.style.cssText = 'font-size:12px;font-weight:700;color:#525c68;';
    countTxt.textContent = t('currentGameMazes', state.gameMazes.length);
    topRow.append(
      countTxt,
      makeBtn(t('backupAll'), 'blue', () => {
        let added = 0;
        for (const m of state.gameMazes) {
          if (addToLibraryUnique(m.name || 'Untitled', m.data)) added++;
        }
        toast(t('toastBackupAll', added));
      }, true)
    );
    bodyEl.appendChild(topRow);

    for (const m of state.gameMazes) {
      const card = document.createElement('div');
      card.className = 'tt-m-card';
      card.appendChild(createPreviewCanvas(m.data));

      const info = document.createElement('div');
      info.className = 'tt-m-info';

      const displayName = m.name || t('unnamed');
      const nameEl = document.createElement('div');
      nameEl.className = 'tt-m-name';
      nameEl.textContent = displayName;

      const dims = m.data?.tiles ? `${m.data.tiles.length}×${m.data.tiles[0]?.length || 0}` : '?';
      const meta = document.createElement('div');
      meta.className = 'tt-m-meta';
      meta.textContent = t('sizeMeta', dims, m.data?.tankSpawns?.length || 0, m.data?.crateSpawns?.length || 0);

      const actions = document.createElement('div');
      actions.className = 'tt-m-actions';

      actions.appendChild(makeBtn(t('copyCode'), 'blue', () => {
        copyText(encodeShareCode(m.name, m.data), t('toastCopied', displayName));
      }, true));

      actions.appendChild(makeBtn(t('downloadJson'), 'grey', () => {
        const safe = (m.name || 'maze').replace(/[^a-z0-9_-]+/gi, '_');
        downloadJson(`tt-maze-${safe}.json`, { ttMazeFormat: 1, name: m.name, data: m.data });
        toast(t('toastJsonDown'));
      }, true));

      actions.appendChild(makeBtn(t('saveToLib'), 'grey', () => {
        const added = addToLibraryUnique(m.name || 'Untitled', m.data);
        toast(added ? t('toastSavedLib', displayName) : t('toastAlreadyLib', displayName));
      }, true));

      info.append(nameEl, meta, actions);
      card.appendChild(info);
      bodyEl.appendChild(card);
    }
  }

  function renderLibraryTab() {
    const lib = loadLibrary();

    const controls = document.createElement('div');
    controls.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;';

    const slotWrap = document.createElement('div');
    slotWrap.style.cssText = 'display:flex;gap:6px;align-items:center;flex:1;min-width:210px;';
    const lbl = document.createElement('span');
    lbl.style.cssText = 'font-size:12px;font-weight:700;color:#4a535e;white-space:nowrap;';
    lbl.textContent = t('replaceInGame');

    const select = document.createElement('select');
    select.className = 'tt-m-select';
    select.style.maxWidth = '230px';

    const canAppend = hasFreeSlot();
    const newOpt = document.createElement('option');
    newOpt.value = '__NEW__';
    newOpt.textContent = t('addAsNew');

    if (canAppend) select.appendChild(newOpt);
    for (const m of state.gameMazes) {
      const opt = document.createElement('option');
      opt.value = String(m.mazeId);
      opt.textContent = `${m.name || t('unnamed')} (#${m.mazeId})`;
      select.appendChild(opt);
    }
    if (!canAppend) select.appendChild(newOpt);
    slotWrap.append(lbl, select);

    const backupRow = document.createElement('div');
    backupRow.style.cssText = 'display:flex;gap:6px;';
    backupRow.appendChild(makeBtn(t('exportAll'), 'grey', () => {
      downloadJson(`tt-maze-library-${Date.now()}.json`, { ttVaultFormat: 1, mazes: loadLibrary() });
      toast(t('toastLibExported'));
    }, true));
    backupRow.appendChild(makeBtn(t('restoreFile'), 'grey', () => {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.json,application/json';
      inp.onchange = async () => {
        try {
          const parsed = JSON.parse(await inp.files[0].text());
          const arr = Array.isArray(parsed?.mazes) ? parsed.mazes : [];
          if (!arr.length) throw new Error(t('toastNoMazeInFile'));
          saveLibrary([...arr, ...loadLibrary()]);
          renderBody();
          toast(t('toastRestored', arr.length));
        } catch (e) {
          toast(t('toastRestoreFail', e.message), true);
        }
      };
      inp.click();
    }, true));

    controls.append(slotWrap, backupRow);
    bodyEl.appendChild(controls);

    if (!lib.length) {
      const n = document.createElement('div');
      n.className = 'tt-m-note';
      n.textContent = t('libEmpty');
      bodyEl.appendChild(n);
      return;
    }

    lib.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'tt-m-card';
      card.appendChild(createPreviewCanvas(item.data));

      const info = document.createElement('div');
      info.className = 'tt-m-info';

      const displayName = item.name || t('unnamed');
      const nameEl = document.createElement('div');
      nameEl.className = 'tt-m-name';
      nameEl.textContent = displayName;

      const dims = item.data?.tiles ? `${item.data.tiles.length}×${item.data.tiles[0]?.length || 0}` : '?';
      const meta = document.createElement('div');
      meta.className = 'tt-m-meta';
      meta.textContent = t('sizeMeta', dims, item.data?.tankSpawns?.length || 0, item.data?.crateSpawns?.length || 0);

      const actions = document.createElement('div');
      actions.className = 'tt-m-actions';

      actions.appendChild(makeBtn(t('useInGame'), 'blue', async () => {
        const targetId = select.value === '__NEW__' ? null : Number(select.value);
        try {
          await saveMazeToGame(targetId, item.name, item.data);
          const refreshed = await tryInstantRefresh();
          toast(refreshed ? t('toastLoadedInstant', displayName) : t('toastLoadedReopen', displayName));
        } catch (e) {
          toast(t('toastFailed', e.message), true);
        }
      }, true));

      actions.appendChild(makeBtn(t('copyCode'), 'grey', () => {
        copyText(encodeShareCode(item.name, item.data), t('toastCopied', displayName));
      }, true));

      actions.appendChild(makeBtn(t('jsonShort'), 'grey', () => {
        const safe = (item.name || 'maze').replace(/[^a-z0-9_-]+/gi, '_');
        downloadJson(`tt-maze-${safe}.json`, { ttMazeFormat: 1, name: item.name, data: item.data });
        toast(t('toastJsonDown'));
      }, true));

      actions.appendChild(makeBtn(t('delete'), 'red', () => {
        const cur = loadLibrary();
        cur.splice(idx, 1);
        saveLibrary(cur);
        renderBody();
        toast(t('toastDeleted'));
      }, true));

      info.append(nameEl, meta, actions);
      card.appendChild(info);
      bodyEl.appendChild(card);
    });
  }

  function renderImportTab() {
    const topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;gap:10px;align-items:center;flex-wrap:wrap;';
    topRow.appendChild(makeBtn(t('chooseFile'), 'grey', () => {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.json,.txt,application/json,text/plain';
      inp.onchange = async () => {
        if (!inp.files[0]) return;
        ta.value = await inp.files[0].text();
        tryPreview();
      };
      inp.click();
    }, true));

    const hint = document.createElement('span');
    hint.style.cssText = 'font-size:12px;color:#5a6470;font-weight:600;';
    hint.textContent = t('pasteHint');
    topRow.appendChild(hint);

    const ta = document.createElement('textarea');
    ta.className = 'tt-m-textarea';
    ta.placeholder = t('placeholder');

    const errText = document.createElement('div');
    errText.style.cssText = 'font-size:12px;font-weight:700;color:#d32f2f;display:none;';

    const previewBox = document.createElement('div');
    previewBox.className = 'tt-m-card';
    previewBox.style.display = 'none';

    const nameInput = document.createElement('input');
    nameInput.className = 'tt-m-input';
    nameInput.placeholder = t('namePlaceholder');
    nameInput.maxLength = MAX_NAME_LENGTH;

    const targetSelect = document.createElement('select');
    targetSelect.className = 'tt-m-select';

    const canAppend = hasFreeSlot();
    const newOpt = document.createElement('option');
    newOpt.value = '__NEW__';
    newOpt.textContent = t('addAsNew');

    if (canAppend) targetSelect.appendChild(newOpt);
    for (const m of state.gameMazes) {
      const opt = document.createElement('option');
      opt.value = String(m.mazeId);
      opt.textContent = t('replaceOption', m.name || t('unnamed'), m.mazeId);
      targetSelect.appendChild(opt);
    }
    if (!canAppend) targetSelect.appendChild(newOpt);

    const libOpt = document.createElement('option');
    libOpt.value = '__LIB__';
    libOpt.textContent = t('saveLibOnly');
    targetSelect.appendChild(libOpt);

    function tryPreview() {
      errText.style.display = 'none';
      previewBox.style.display = 'none';
      state.pendingImport = null;
      if (!ta.value.trim()) return;
      try {
        const parsed = parseMazeInput(ta.value);
        state.pendingImport = parsed;
        nameInput.value = parsed.name.slice(0, MAX_NAME_LENGTH);
        previewBox.innerHTML = '';
        previewBox.appendChild(createPreviewCanvas(parsed.data, 172, 108));
        const txt = document.createElement('div');
        txt.style.cssText = 'font-size:13px;color:#2c343e;line-height:1.5;font-weight:700;white-space:pre-line;';
        txt.textContent = t(
          'readyPreview',
          parsed.data.tiles.length,
          parsed.data.tiles[0].length,
          parsed.data.tankSpawns.length,
          parsed.data.crateSpawns.length
        );
        previewBox.appendChild(txt);
        previewBox.style.display = 'flex';
      } catch (e) {
        errText.textContent = e.message;
        errText.style.display = 'block';
      }
    }

    ta.addEventListener('input', tryPreview);

    const importBtn = makeBtn(t('importBtn'), 'blue', async () => {
      if (!state.pendingImport) {
        tryPreview();
        if (!state.pendingImport) return;
      }
      const finalName = (nameInput.value.trim() || state.pendingImport.name || 'Imported').slice(0, MAX_NAME_LENGTH);
      const data = state.pendingImport.data;
      const target = targetSelect.value;

      if (target === '__LIB__') {
        const added = addToLibraryUnique(finalName, data);
        toast(added ? t('toastSavedLib', finalName) : t('toastAlreadyLib', finalName));
        state.activeTab = 'library';
        renderBody();
        return;
      }

      try {
        const mazeId = target === '__NEW__' ? null : Number(target);
        await saveMazeToGame(mazeId, finalName, data);
        const refreshed = await tryInstantRefresh();
        toast(refreshed ? t('toastImportedInstant', finalName) : t('toastImportedReopen', finalName));
        if (!refreshed) {
          state.activeTab = 'game';
          renderBody();
        }
      } catch (e) {
        toast(t('toastImportFail', e.message), true);
      }
    });

    bodyEl.append(topRow, ta, errText, previewBox, nameInput, targetSelect, importBtn);
  }

  function init() {
    if (document.body) buildUI();
    else document.addEventListener('DOMContentLoaded', buildUI, { once: true });
  }

  init();
})();
