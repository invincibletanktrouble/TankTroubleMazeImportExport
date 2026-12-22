(function () {
  'use strict';

  if (window.__TT_MAZE_IMPORT_EXPORT_LOADED__) return;
  window.__TT_MAZE_IMPORT_EXPORT_LOADED__ = true;

  // Self-cleaning hook to capture TankTrouble's live MazeCreatorOverlay instance
  let mazeCreatorOverlay = null;
  try {
    if (!Object.prototype.hasOwnProperty.call(Object.prototype, 'MazeCreatorOverlay')) {
      Object.defineProperty(Object.prototype, 'MazeCreatorOverlay', {
        configurable: true,
        enumerable: false,
        get() { return undefined; },
        set(val) {
          Object.defineProperty(this, 'MazeCreatorOverlay', {
            value: val, writable: true, enumerable: true, configurable: true,
          });
          if (val && typeof val === 'object' && typeof val._loadMazes === 'function') {
            mazeCreatorOverlay = val;
            try { delete Object.prototype.MazeCreatorOverlay; } catch (_) {}
          }
        },
      });
    }
  } catch (_) {}

  const VERSION = '1.3.1';
  const REPO_URL = 'https://github.com/invincibletanktrouble/TankTroubleMazeImportExport';
  const LIBRARY_KEY = 'tt_custom_maze_vault_v1';
  const GROUPS_KEY = 'tt_custom_maze_groups_v1';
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
      barGroups: (n) => `Groups (${n})`,
      title: 'Maze Creator — Import / Export',
      refresh: 'Refresh',
      tabGame: 'In-Game Mazes',
      tabLibrary: 'My Library',
      tabGroups: 'Map Groups',
      tabImport: 'Import Maze',
      noGameMazes: 'No in-game mazes loaded yet. Click "Refresh" or load a Map Group.',
      currentGameMazes: (n, max) =>
        max ? `${n} / ${max} in-game maze(s)` : `${n} current in-game maze(s)`,
      backupAll: 'Backup All',
      saveAsGroup: 'Save as Group',
      clearAllBtn: 'Clear All',
      unnamed: '(Unnamed)',
      sizeMeta: (dims, tanks, crates) =>
        `Size: ${dims} • ${tanks} Tank${tanks === 1 ? '' : 's'} • ${crates} Crate${crates === 1 ? '' : 's'}`,
      copyCode: 'Copy Code',
      downloadJson: 'Download .JSON',
      saveToLib: 'Save to Library',
      replaceInGame: 'Next target:',
      slotOption: (num, name, id) => `Slot ${num}: ${name} (#${id})`,
      addAsNew: '+ Add as New Maze (free slot)',
      exportAll: 'Export All',
      restoreFile: 'Restore File',
      libEmpty: 'Your library is empty. Save mazes from "In-Game Mazes" or add them via "Import Maze".',
      useInGame: 'Use in Game',
      loadingBtn: 'Loading...',
      loadedBtn: 'Loaded ✓',
      jsonShort: '.JSON',
      delete: 'Delete',
      newGroupBtn: '+ New Group',
      saveCurrentGroupBtn: 'Save Current In-Game',
      clearInGameBtn: 'Clear In-Game (0 Maps)',
      groupsEmpty: 'No Map Groups yet. Create presets like "2P Maps", "8P Maps", or an "Empty" group to swap all slots in 1 click!',
      groupMapsCount: (n) => (n === 0 ? 'Empty (0 Maps)' : `${n} Map${n === 1 ? '' : 's'}`),
      groupMoreBadge: (n) => `+${n} more`,
      loadGroupBtn: 'Load Group',
      editBtn: 'Edit',
      createGroupTitle: 'Create Map Group',
      editGroupTitle: 'Edit Map Group',
      groupNamePlaceholder: 'Group name (e.g. 2P Maps, 8P Maps, Empty)',
      groupSelectedCount: (n, max) => `Selected: ${n} map${n === 1 ? '' : 's'} (Slots: ${max})`,
      groupEmptyHint: 'Add as many maps as you want (or 0 for an Empty group). When loading, you can pick any maps or load random ones.',
      openGroupBtn: 'Open / Pick',
      openShortBtn: 'Open',
      randomGroupBtn: (n) => `Random ${n}`,
      firstGroupBtn: (n) => `First ${n}`,
      backGroupsBtn: '← Back',
      loadSelectedBtn: (n) => `Load Selected (${n})`,
      clearSelBtn: 'Clear',
      useShortBtn: 'Use',
      pickHint: (max) => `Click maps to pick up to ${max} for 1-click batch load, or click "Use" to load one:`,
      toastRandomLoaded: (name, count) => `Loaded ${count} random map(s) from "${name}"!`,
      toastSelectedLoaded: (name, count) => `Loaded ${count} selected map(s) from "${name}"!`,
      groupNoLibMaps: 'No maps in My Library yet. You can still save an Empty (0-map) group.',
      saveGroupBtn: 'Save Group',
      cancelBtn: 'Cancel',
      groupLimitWarn: (max) => `Limit reached: your account supports up to ${max} in-game map(s).`,
      progressBackup: 'Backing up...',
      progressLoading: (i, total) => `Loading ${i}/${total}...`,
      progressClearing: (i, total) => `Clearing ${i}/${total}...`,
      chooseFile: 'Choose .JSON File',
      pasteHint: 'Or paste a TTMAZE1:... code / JSON below',
      placeholder: 'Paste TTMAZE1:... share code or JSON here...',
      namePlaceholder: 'Maze Name',
      replaceOption: (num, name, id) => `Replace Slot ${num}: ${name} (#${id})`,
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
      errGroupName: 'Please enter a group name.',
      toastRefreshed: (n) => `Refreshed ${n} maze(s)!`,
      toastRefreshFail: (m) => `Refresh failed: ${m}`,
      toastCopied: (name) => (name ? `Copied share code for "${name}"!` : 'Share code copied!'),
      toastJsonDown: 'JSON downloaded!',
      toastSavedLib: (name) => `Saved "${name}" to My Library!`,
      toastAlreadyLib: (name) => `"${name}" is already in My Library.`,
      toastBackupAll: (n) => (n ? `Backed up ${n} new maze(s) to My Library!` : 'All current mazes are already in My Library.'),
      toastLibExported: 'Library & Groups backup downloaded!',
      toastNoMazeInFile: 'No mazes or groups found in this file.',
      toastRestored: (m, g) =>
        g ? `Restored ${m} new maze(s) & ${g} group(s)!` : `Added ${m} maze(s) to My Library!`,
      toastRestoreFail: (m) => `Restore failed: ${m}`,
      toastLoadedSlot: (name, slotNum, nextLabel) =>
        nextLabel
          ? `Loaded "${name}" into Slot ${slotNum}! Next: ${nextLabel}`
          : `Loaded "${name}" into Slot ${slotNum}!`,
      toastAddedNew: (name, nextLabel) =>
        nextLabel
          ? `Added "${name}" as a new maze! Next: ${nextLabel}`
          : `Added "${name}" as a new maze!`,
      toastImportedInstant: (name) => `Imported "${name}" into Maze Creator!`,
      toastImportedReopen: (name) => `Imported "${name}"! Reopen Maze Creator to see it.`,
      toastFailed: (m) => `Failed: ${m}`,
      toastImportFail: (m) => `Import failed: ${m}`,
      toastDeleted: 'Deleted from My Library.',
      toastGroupSaved: (name) => `Saved group "${name}"!`,
      toastGroupDeleted: 'Map Group deleted.',
      toastGroupLoaded: (name, count) =>
        count === 0
          ? `Loaded "${name}" — cleared all in-game mazes (backed up to Library)!`
          : `Loaded group "${name}" (${count} map${count === 1 ? '' : 's'})!`,
      toastGroupPartialLimit: (name, count) =>
        `Loaded first ${count} map(s) from "${name}" (account slot limit reached).`,
      toastClearedAll: 'Cleared all in-game mazes (backed up to My Library)!',
      toastCurrentSavedGroup: (name, n) => `Saved ${n} in-game map(s) as group "${name}"!`,
      toastNoGameToSave: 'No in-game mazes to save as a group.',
      promptCopy: 'Copy share code:',
    },
    zh: {
      langBtn: 'EN',
      barExport: '导出地图',
      barImport: '导入地图',
      barLibrary: (n) => `我的地图库 (${n})`,
      barGroups: (n) => `地图组 (${n})`,
      title: '地图编辑器 — 导入 / 导出',
      refresh: '刷新',
      tabGame: '游戏内地图',
      tabLibrary: '我的地图库',
      tabGroups: '地图组',
      tabImport: '导入地图',
      noGameMazes: '暂未加载游戏内地图，请点击“刷新”或载入一个地图组。',
      currentGameMazes: (n, max) =>
        max ? `当前游戏内地图：${n} / ${max}` : `当前游戏内共有 ${n} 张地图`,
      backupAll: '全部备份',
      saveAsGroup: '存为地图组',
      clearAllBtn: '清空全部',
      unnamed: '（未命名）',
      sizeMeta: (dims, tanks, crates) => `尺寸: ${dims} • ${tanks} 坦克 • ${crates} 武器箱`,
      copyCode: '复制代码',
      downloadJson: '下载 .JSON',
      saveToLib: '存入地图库',
      replaceInGame: '目标槽位：',
      slotOption: (num, name, id) => `槽位 ${num}: ${name} (#${id})`,
      addAsNew: '+ 新建地图（空位）',
      exportAll: '导出全部',
      restoreFile: '导入备份',
      libEmpty: '地图库为空。请从“游戏内地图”保存，或通过“导入地图”添加。',
      useInGame: '载入到游戏',
      loadingBtn: '载入中...',
      loadedBtn: '已载入 ✓',
      jsonShort: '.JSON',
      delete: '删除',
      newGroupBtn: '+ 新建地图组',
      saveCurrentGroupBtn: '保存当前游戏地图',
      clearInGameBtn: '清空游戏地图 (0张)',
      groupsEmpty: '暂无地图组。可创建“2P地图”、“8P地图”或“空地图组”，实现一键批量替换！',
      groupMapsCount: (n) => (n === 0 ? '空组 (0 张地图)' : `${n} 张地图`),
      groupMoreBadge: (n) => `+${n} 张`,
      loadGroupBtn: '一键载入',
      editBtn: '编辑',
      createGroupTitle: '新建地图组',
      editGroupTitle: '编辑地图组',
      groupNamePlaceholder: '地图组名称（如 2P地图、8P地图、空组）',
      groupSelectedCount: (n, max) => `已选择：${n} 张地图（槽位上限：${max}）`,
      groupEmptyHint: '可添加任意数量地图（0张为空组）。载入时可任选几张或随机载入。',
      openGroupBtn: '打开 / 挑选',
      openShortBtn: '打开',
      randomGroupBtn: (n) => `随机 ${n} 张`,
      firstGroupBtn: (n) => `前 ${n} 张`,
      backGroupsBtn: '← 返回',
      loadSelectedBtn: (n) => `载入已选 (${n})`,
      clearSelBtn: '清空选择',
      useShortBtn: '载入',
      pickHint: (max) => `点击地图最多挑选 ${max} 张一键载入，或点“载入”单张替换：`,
      toastRandomLoaded: (name, count) => `已从“${name}”随机载入 ${count} 张地图！`,
      toastSelectedLoaded: (name, count) => `已从“${name}”载入所选的 ${count} 张地图！`,
      groupNoLibMaps: '地图库暂无地图，你仍可保存一个 0 地图的空组。',
      saveGroupBtn: '保存地图组',
      cancelBtn: '取消',
      groupLimitWarn: (max) => `已达上限：当前账号最多支持 ${max} 张游戏内地图。`,
      progressBackup: '正在备份...',
      progressLoading: (i, total) => `载入中 ${i}/${total}...`,
      progressClearing: (i, total) => `清理中 ${i}/${total}...`,
      chooseFile: '选择 .JSON 文件',
      pasteHint: '或在下方粘贴 TTMAZE1:... 分享码 / JSON',
      placeholder: '在此粘贴 TTMAZE1:... 分享码或 JSON...',
      namePlaceholder: '地图名称',
      replaceOption: (num, name, id) => `替换槽位 ${num}：${name} (#${id})`,
      saveLibOnly: '仅保存到我的地图库',
      readyPreview: (w, h, tanks, crates) => `可以导入！\n尺寸: ${w}×${h} • ${tanks} 坦克 • ${crates} 武器箱`,
      importBtn: '导入地图',
      madeByPrefix: '作者：',
      errEmptyInput: '请先粘贴分享码或 JSON。',
      errInvalidData: '未找到有效的 TankTrouble 地图数据。',
      errInvalidGrid: '地图网格数据无效。',
      errNoPlayerId: '未检测到玩家 ID，请重新打开地图编辑器。',
      errServer: '服务器错误',
      errGroupName: '请输入地图组名称。',
      toastRefreshed: (n) => `已刷新 ${n} 张地图！`,
      toastRefreshFail: (m) => `刷新失败：${m}`,
      toastCopied: (name) => (name ? `已复制“${name}”的分享码！` : '分享码已复制！'),
      toastJsonDown: 'JSON 文件已下载！',
      toastSavedLib: (name) => `已将“${name}”保存到我的地图库！`,
      toastAlreadyLib: (name) => `“${name}”已在我的地图库中。`,
      toastBackupAll: (n) => (n ? `已备份 ${n} 张新地图到我的地图库！` : '当前所有地图都已在地图库中。'),
      toastLibExported: '地图库与地图组备份已下载！',
      toastNoMazeInFile: '文件中未找到任何地图或地图组。',
      toastRestored: (m, g) =>
        g ? `已恢复 ${m} 张新地图和 ${g} 个地图组！` : `已向地图库添加 ${m} 张地图！`,
      toastRestoreFail: (m) => `恢复失败：${m}`,
      toastLoadedSlot: (name, slotNum, nextLabel) =>
        nextLabel
          ? `已将“${name}”载入槽位 ${slotNum}！下一个：${nextLabel}`
          : `已将“${name}”载入槽位 ${slotNum}！`,
      toastAddedNew: (name, nextLabel) =>
        nextLabel
          ? `已将“${name}”添加为新地图！下一个：${nextLabel}`
          : `已将“${name}”添加为新地图！`,
      toastImportedInstant: (name) => `已将“${name}”导入地图编辑器！`,
      toastImportedReopen: (name) => `已导入“${name}”！重新打开地图编辑器即可查看。`,
      toastFailed: (m) => `操作失败：${m}`,
      toastImportFail: (m) => `导入失败：${m}`,
      toastDeleted: '已从我的地图库删除。',
      toastGroupSaved: (name) => `已保存地图组“${name}”！`,
      toastGroupDeleted: '已删除地图组。',
      toastGroupLoaded: (name, count) =>
        count === 0
          ? `已载入“${name}” — 已清空所有游戏内地图（已自动备份到地图库）！`
          : `已一键载入地图组“${name}”（共 ${count} 张）！`,
      toastGroupPartialLimit: (name, count) =>
        `已载入“${name}”的前 ${count} 张地图（已达账号槽位上限）。`,
      toastClearedAll: '已清空所有游戏内地图（原地图已自动备份）！',
      toastCurrentSavedGroup: (name, n) => `已将当前 ${n} 张地图保存为地图组“${name}”！`,
      toastNoGameToSave: '当前游戏内没有可保存的地图。',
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
    isPremium: null,
    ajaxHeaders: { 'Content-Type': 'application/json' },
    gameMazes: [],
    activeTab: 'game',
    pendingImport: null,
    modalOpen: false,
    mazeMenuArmed: false,
    armedAt: 0,
    barVisible: false,
    libTargetSlot: null,
    sessionLoadedIds: new Set(),
    editingGroup: null, // { id: string|null, name: string, mazeIds: string[] }
    viewingGroupId: null,
    groupPickIds: [],
    isBusy: false,
  };

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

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
      state.isPremium = null;
      state.libTargetSlot = null;
    }
  }

  function applyMazesMeta(data) {
    if (!data || typeof data !== 'object') return;
    if (Array.isArray(data.mazes)) state.gameMazes = data.mazes;
    if (typeof data.maxCount === 'number' && data.maxCount > 0) {
      state.slotLimit = data.maxCount;
    }
    if (typeof data.premium === 'boolean') {
      state.isPremium = data.premium;
    }
  }

  function detectSlotLimit() {
    if (typeof state.slotLimit === 'number' && state.slotLimit > 0) return;
    if (mazeCreatorOverlay && typeof mazeCreatorOverlay.maxCount === 'number' && mazeCreatorOverlay.maxCount > 0) {
      state.slotLimit = mazeCreatorOverlay.maxCount;
      return;
    }
    const txt = document.body ? document.body.innerText || '' : '';
    if (/premium membership is required to make more/i.test(txt)) {
      state.slotLimit = state.gameMazes.length || 3;
    } else if (state.gameMazes.length >= PREMIUM_MAX_SLOTS) {
      state.slotLimit = PREMIUM_MAX_SLOTS;
    }
  }

  function getEffectiveMaxSlots() {
    detectSlotLimit();
    return state.slotLimit ?? PREMIUM_MAX_SLOTS;
  }

  function hasFreeSlot() {
    return state.gameMazes.length < getEffectiveMaxSlots();
  }

  function getDefaultTargetValue() {
    if (hasFreeSlot()) return '__NEW__';
    if (state.gameMazes.length) {
      return String(state.gameMazes[state.gameMazes.length - 1].mazeId);
    }
    return '__NEW__';
  }

  // --- Hook window.fetch to detect Maze Creator calls, playerId, mazes & maxCount ---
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
      res.clone().json().then((json) => {
        const data = json?.result?.data;
        if (data && Array.isArray(data.mazes)) {
          applyMazesMeta(data);
          updateStaticLabels();
          if (state.modalOpen && !state.isBusy) renderBody();
        }
        setTimeout(() => { syncVisibility(); detectSlotLimit(); }, 120);
        setTimeout(() => { syncVisibility(); detectSlotLimit(); }, 400);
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

  // --- Detect Maze Creator overlay & direct live refresh ---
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
    const mc = document.querySelector('.mazeCreator');
    if (mc && !isInsideIgnoredArea(mc) && isNodeVisible(mc)) {
      return mc;
    }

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

  function refreshMazeCreatorInPlace() {
    try {
      if (mazeCreatorOverlay && typeof mazeCreatorOverlay._loadMazes === 'function' && mazeCreatorOverlay.showing) {
        mazeCreatorOverlay._loadMazes();
        return true;
      }
    } catch (_) {}
    return false;
  }

  // --- Helpers: Base64, Library & Groups storage, Validation ---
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
      if (!Array.isArray(parsed)) return [];
      let changed = false;
      for (let i = 0; i < parsed.length; i++) {
        if (!parsed[i].id) {
          parsed[i].id = 'm_' + Date.now() + '_' + i + '_' + Math.random().toString(36).slice(2, 6);
          changed = true;
        }
      }
      if (changed) localStorage.setItem(LIBRARY_KEY, JSON.stringify(parsed));
      return parsed;
    } catch (_) {
      return [];
    }
  }

  function saveLibrary(list) {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
    updateStaticLabels();
  }

  function loadGroups() {
    try {
      const raw = localStorage.getItem(GROUPS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveGroups(list) {
    localStorage.setItem(GROUPS_KEY, JSON.stringify(list));
    updateStaticLabels();
  }

  function removeMazeIdFromAllGroups(mazeId) {
    const groups = loadGroups();
    let changed = false;
    for (const g of groups) {
      if (Array.isArray(g.mazeIds) && g.mazeIds.includes(mazeId)) {
        g.mazeIds = g.mazeIds.filter((id) => id !== mazeId);
        changed = true;
      }
    }
    if (changed) saveGroups(groups);
  }

  function resolveGroupMazes(group, lib = loadLibrary()) {
    const mapById = new Map(lib.map((item) => [item.id, item]));
    const out = [];
    for (const id of (group.mazeIds || [])) {
      const found = mapById.get(id);
      if (found) out.push(found);
    }
    return out;
  }

  function mazeFingerprint(name, data) {
    return `${name || ''}::${JSON.stringify(data || {})}`;
  }

  function ensureInLibrary(name, data) {
    const lib = loadLibrary();
    const fp = mazeFingerprint(name, data);
    const existing = lib.find((item) => mazeFingerprint(item.name, item.data) === fp);
    if (existing) return { id: existing.id, added: false };
    const id = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    lib.unshift({
      id,
      name: name || 'Untitled',
      savedAt: new Date().toISOString(),
      data,
    });
    saveLibrary(lib);
    return { id, added: true };
  }

  function addToLibraryUnique(name, data) {
    return ensureInLibrary(name, data).added;
  }

  function backupCurrentGameMazes() {
    let added = 0;
    const ids = [];
    for (const m of state.gameMazes) {
      const res = ensureInLibrary(m.name || 'Untitled', m.data);
      if (res.added) added++;
      ids.push(res.id);
    }
    return { added, ids };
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
      if (mazeCreatorOverlay && mazeCreatorOverlay.playerId) {
        setActivePlayerId(mazeCreatorOverlay.playerId);
        return state.playerId;
      }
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
      applyMazesMeta(data);
      detectSlotLimit();
      updateStaticLabels();
      if (!silent) toast(t('toastRefreshed', state.gameMazes.length));
      if (state.modalOpen && !state.isBusy) renderBody();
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

    // If trying to add new when slots are already full, auto-replace the LAST map
    let targetId = mazeId;
    if (targetId === null && !hasFreeSlot() && state.gameMazes.length) {
      targetId = Number(state.gameMazes[state.gameMazes.length - 1].mazeId);
    }

    try {
      const out = await rpcCall('tanktrouble.customMaze.saveMaze', [pid, targetId, cleanName, data]);
      await refreshGameMazes(true);
      const liveRefreshed = refreshMazeCreatorInPlace();
      return {
        out,
        usedTargetId: targetId,
        createdMazeId: out?.mazeId ?? null,
        liveRefreshed,
      };
    } catch (e) {
      // Fallback: if server rejects new maze due to free/premium limit, replace the LAST map seamlessly
      if (targetId === null && /premium|limit|max|more/i.test(e.message || '')) {
        state.slotLimit = state.gameMazes.length || 3;
        if (state.gameMazes.length) {
          const lastId = Number(state.gameMazes[state.gameMazes.length - 1].mazeId);
          const out = await rpcCall('tanktrouble.customMaze.saveMaze', [pid, lastId, cleanName, data]);
          await refreshGameMazes(true);
          const liveRefreshed = refreshMazeCreatorInPlace();
          return {
            out,
            usedTargetId: lastId,
            createdMazeId: out?.mazeId ?? null,
            liveRefreshed,
          };
        }
      }
      throw e;
    }
  }

  // Batch load a Map Group (0..maxCount maps): auto-backup -> replace -> add -> delete extras -> live refresh
  async function applyMapGroup(groupMazes, onProgress) {
    const pid = detectPlayerId();
    if (!pid) throw new Error(t('errNoPlayerId'));

    if (onProgress) onProgress(t('progressBackup'));
    await refreshGameMazes(true);
    backupCurrentGameMazes();

    const maxSlots = getEffectiveMaxSlots();
    const targetList = groupMazes.slice(0, maxSlots);
    const truncatedByKnownLimit = groupMazes.length > maxSlots;

    const existing = [...state.gameMazes];
    const replaceCount = Math.min(existing.length, targetList.length);
    const totalOps = targetList.length + Math.max(0, existing.length - targetList.length);
    let doneOps = 0;
    let loadedCount = 0;
    let hitServerLimit = false;

    // 1. Replace existing slots in-place
    for (let i = 0; i < replaceCount; i++) {
      doneOps++;
      if (onProgress) onProgress(t('progressLoading', doneOps, totalOps));
      const m = targetList[i];
      const cleanName = (m.name || 'Maze').slice(0, MAX_NAME_LENGTH);
      await rpcCall('tanktrouble.customMaze.saveMaze', [pid, Number(existing[i].mazeId), cleanName, m.data]);
      loadedCount++;
      await sleep(120);
    }

    // 2. Add remaining maps into free slots
    for (let i = replaceCount; i < targetList.length; i++) {
      doneOps++;
      if (onProgress) onProgress(t('progressLoading', doneOps, totalOps));
      const m = targetList[i];
      const cleanName = (m.name || 'Maze').slice(0, MAX_NAME_LENGTH);
      try {
        await rpcCall('tanktrouble.customMaze.saveMaze', [pid, null, cleanName, m.data]);
        loadedCount++;
        await sleep(120);
      } catch (e) {
        if (/premium|limit|max|more/i.test(e.message || '')) {
          state.slotLimit = loadedCount || 3;
          hitServerLimit = true;
          break;
        }
        throw e;
      }
    }

    // 3. Delete extra in-game slots if group has fewer maps (including 0 maps / Empty group)
    for (let i = existing.length - 1; i >= targetList.length; i--) {
      doneOps++;
      if (onProgress) onProgress(t('progressClearing', doneOps, totalOps));
      await rpcCall('tanktrouble.customMaze.deleteMaze', [pid, Number(existing[i].mazeId)]);
      await sleep(120);
    }

    await refreshGameMazes(true);
    const liveRefreshed = refreshMazeCreatorInPlace();

    return {
      loadedCount,
      truncated: truncatedByKnownLimit || hitServerLimit,
      liveRefreshed,
    };
  }

  // Move target slot BACKWARDS one by one when full: Slot N -> Slot N-1 -> ... -> Slot 1 -> Slot N
  function advanceLibraryTargetBackwards(usedTargetId, createdMazeId) {
    const len = state.gameMazes.length;
    if (!len) {
      state.libTargetSlot = '__NEW__';
      return null;
    }

    if (usedTargetId === null) {
      if (hasFreeSlot()) {
        state.libTargetSlot = '__NEW__';
        return null;
      }
      const createdIdx = createdMazeId != null
        ? state.gameMazes.findIndex((m) => Number(m.mazeId) === Number(createdMazeId))
        : len - 1;
      const nextIdx = createdIdx >= 0 ? (createdIdx - 1 + len) % len : len - 1;
      state.libTargetSlot = String(state.gameMazes[nextIdx].mazeId);
      return `Slot ${nextIdx + 1}`;
    }

    const idx = state.gameMazes.findIndex((m) => Number(m.mazeId) === Number(usedTargetId));
    const nextIdx = idx >= 0 ? (idx - 1 + len) % len : len - 1;
    state.libTargetSlot = String(state.gameMazes[nextIdx].mazeId);
    return `Slot ${nextIdx + 1}`;
  }

  // --- Exact TankTrouble Thumbnail Renderer (Straight Tanks & Crates) ---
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

    ctx.save();
    ctx.translate(x + 0.5, y + 0.5);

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
  let barEl, barExpBtn, barImpBtn, barLibBtn, barGrpBtn, barLangBtn;
  let backdropEl, titleEl, refreshBtn, modalLangBtn, bodyEl, toastEl, creditPrefixEl;
  let tabBtns = {};

  function toast(msg, isErr = false) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.style.background = isErr ? '#d32f2f' : '#2e7d32';
    toastEl.style.borderColor = isErr ? '#9a1b1b' : '#1b5e20';
    toastEl.style.opacity = '1';
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => { toastEl.style.opacity = '0'; }, 3800);
  }

  function updateStaticLabels() {
    if (barExpBtn) barExpBtn.textContent = t('barExport');
    if (barImpBtn) barImpBtn.textContent = t('barImport');
    if (barLibBtn) barLibBtn.textContent = t('barLibrary', loadLibrary().length);
    if (barGrpBtn) barGrpBtn.textContent = t('barGroups', loadGroups().length);
    if (barLangBtn) barLangBtn.textContent = t('langBtn');
    if (titleEl) titleEl.textContent = t('title');
    if (refreshBtn) refreshBtn.textContent = t('refresh');
    if (modalLangBtn) modalLangBtn.textContent = t('langBtn');
    if (creditPrefixEl) creditPrefixEl.textContent = t('madeByPrefix');
    if (tabBtns.game) tabBtns.game.textContent = t('tabGame');
    if (tabBtns.library) tabBtns.library.textContent = t('tabLibrary');
    if (tabBtns.groups) tabBtns.groups.textContent = t('tabGroups');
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
      .tt-btn:disabled { opacity: 0.65; cursor: wait; }
      .tt-btn-blue {
        background: linear-gradient(180deg, #3a96ec 0%, #1c72c9 100%);
        border: 2px solid #155aa1; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0,0,0,0.35);
        box-shadow: 0 2px 0 #11477f;
      }
      .tt-btn-green {
        background: linear-gradient(180deg, #34b857 0%, #208c3d 100%);
        border: 2px solid #176c2e; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0,0,0,0.3);
        box-shadow: 0 2px 0 #125624;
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
        width: min(700px, 94vw); max-height: 86vh;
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
        display: flex; gap: 8px; padding: 10px 16px; flex-wrap: wrap;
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
      .tt-m-group-card {
        display: flex; flex-direction: column; gap: 8px; padding: 12px;
        background: #ffffff; border: 2px solid #d1d7e0; border-radius: 9px;
        box-shadow: 0 2px 5px rgba(0,0,0,0.06);
      }
      .tt-m-group-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      }
      .tt-m-badge {
        display: inline-block; padding: 2px 8px; border-radius: 99px;
        font-size: 11px; font-weight: 800; background: #e3eefc; color: #155aa1;
        border: 1px solid #b6d3f7;
      }
      .tt-m-badge-empty {
        background: #f3e8ff; color: #6b21a8; border-color: #d8b4fe;
      }
      .tt-m-thumbs-row {
        display: flex; gap: 6px; flex-wrap: wrap; align-items: center;
      }
      .tt-m-more-pill {
        padding: 6px 10px; border-radius: 7px; font-size: 12px; font-weight: 800;
        background: #eef1f6; color: #4a535e; border: 1.5px solid #cfd5de;
      }
      .tt-m-picker-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 8px; max-height: 225px; overflow-y: auto; padding: 4px 2px;
      }
      .tt-m-pick-item {
        display: flex; gap: 8px; align-items: center; padding: 7px;
        background: #ffffff; border: 2px solid #d1d7e0; border-radius: 8px;
        cursor: pointer; user-select: none; position: relative;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .tt-m-pick-item:hover { border-color: #7eb5ec; }
      .tt-m-pick-item.selected {
        border-color: #1c72c9; background: #eef6ff;
      }
      .tt-m-order-pill {
        position: absolute; top: 4px; right: 5px;
        min-width: 20px; height: 20px; padding: 0 5px; border-radius: 99px;
        background: #1c72c9; color: #ffffff; font-size: 11px; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center;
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
    state.editingGroup = null;
    state.viewingGroupId = null;
    state.groupPickIds = [];
    state.sessionLoadedIds.clear();
    state.libTargetSlot = getDefaultTargetValue();
    backdropEl.style.display = 'flex';
    ensureSpritesLoaded();
    detectSlotLimit();
    updateStaticLabels();
    renderBody();
  }

  function closeModal() {
    if (state.isBusy) return;
    state.modalOpen = false;
    state.editingGroup = null;
    state.viewingGroupId = null;
    state.groupPickIds = [];
    state.sessionLoadedIds.clear();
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
    barGrpBtn = makeBtn(t('barGroups', loadGroups().length), 'grey', () => openModal('groups'));
    barLangBtn = makeBtn(t('langBtn'), 'grey', toggleLang);

    barEl.append(barExpBtn, barImpBtn, barLibBtn, barGrpBtn, barLangBtn);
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
    refreshBtn = makeBtn(t('refresh'), 'grey', () => {
      refreshGameMazes(false);
      refreshMazeCreatorInPlace();
    }, true);

    const closeBtn = makeBtn('✕', 'red', closeModal);
    closeBtn.classList.add('tt-m-close');
    hRight.append(modalLangBtn, refreshBtn, closeBtn);
    header.append(titleEl, hRight);

    const tabs = document.createElement('div');
    tabs.className = 'tt-m-tabs';
    [
      ['game', 'tabGame'],
      ['library', 'tabLibrary'],
      ['groups', 'tabGroups'],
      ['import', 'tabImport'],
    ].forEach(([key, i18nKey]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tt-m-tab';
      b.textContent = t(i18nKey);
      b.addEventListener('click', () => {
        if (state.isBusy) return;
        state.activeTab = key;
        state.editingGroup = null;
        state.viewingGroupId = null;
        state.groupPickIds = [];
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
    const prevScroll = bodyEl.scrollTop;
    bodyEl.innerHTML = '';

    if (state.activeTab === 'game') renderGameTab();
    else if (state.activeTab === 'library') renderLibraryTab();
    else if (state.activeTab === 'groups') renderGroupsTab();
    else renderImportTab();

    bodyEl.scrollTop = prevScroll;
  }

  async function runClearAllInGame(triggerBtn) {
    if (state.isBusy) return;
    state.isBusy = true;
    const origText = triggerBtn.textContent;
    triggerBtn.disabled = true;
    try {
      await applyMapGroup([], (msg) => {
        triggerBtn.textContent = msg;
      });
      toast(t('toastClearedAll'));
      renderBody();
    } catch (e) {
      triggerBtn.disabled = false;
      triggerBtn.textContent = origText;
      toast(t('toastFailed', e.message), true);
    } finally {
      state.isBusy = false;
    }
  }

  function startSaveCurrentAsGroup() {
    if (!state.gameMazes.length) {
      toast(t('toastNoGameToSave'), true);
      return;
    }
    const { ids } = backupCurrentGameMazes();
    state.activeTab = 'groups';
    state.editingGroup = {
      id: null,
      name: `Group (${ids.length} Maps)`,
      mazeIds: ids,
    };
    renderBody();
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
    topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;';
    const countTxt = document.createElement('span');
    countTxt.style.cssText = 'font-size:12px;font-weight:700;color:#525c68;';
    countTxt.textContent = t('currentGameMazes', state.gameMazes.length, state.slotLimit);

    const topBtns = document.createElement('div');
    topBtns.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';

    topBtns.appendChild(makeBtn(t('backupAll'), 'blue', () => {
      const { added } = backupCurrentGameMazes();
      toast(t('toastBackupAll', added));
    }, true));

    topBtns.appendChild(makeBtn(t('saveAsGroup'), 'grey', startSaveCurrentAsGroup, true));

    const clearBtn = makeBtn(t('clearAllBtn'), 'red', () => runClearAllInGame(clearBtn), true);
    topBtns.appendChild(clearBtn);

    topRow.append(countTxt, topBtns);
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
    select.style.maxWidth = '245px';

    const canAppend = hasFreeSlot();
    const newOpt = document.createElement('option');
    newOpt.value = '__NEW__';
    newOpt.textContent = t('addAsNew');

    if (canAppend) select.appendChild(newOpt);
    state.gameMazes.forEach((m, i) => {
      const opt = document.createElement('option');
      opt.value = String(m.mazeId);
      opt.textContent = t('slotOption', i + 1, m.name || t('unnamed'), m.mazeId);
      select.appendChild(opt);
    });
    if (!canAppend) select.appendChild(newOpt);

    const validVals = Array.from(select.options).map((o) => o.value);
    if (
      state.libTargetSlot &&
      validVals.includes(state.libTargetSlot) &&
      !(state.libTargetSlot === '__NEW__' && !canAppend && state.gameMazes.length)
    ) {
      select.value = state.libTargetSlot;
    } else {
      select.value = getDefaultTargetValue();
      state.libTargetSlot = select.value;
    }
    select.addEventListener('change', () => {
      state.libTargetSlot = select.value;
    });

    slotWrap.append(lbl, select);

    const backupRow = document.createElement('div');
    backupRow.style.cssText = 'display:flex;gap:6px;';
    backupRow.appendChild(makeBtn(t('exportAll'), 'grey', () => {
      downloadJson(`tt-maze-library-${Date.now()}.json`, {
        ttVaultFormat: 2,
        mazes: loadLibrary(),
        groups: loadGroups(),
      });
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
          const grpArr = Array.isArray(parsed?.groups) ? parsed.groups : [];
          if (!arr.length && !grpArr.length) throw new Error(t('toastNoMazeInFile'));

          const idMap = new Map();
          let addedMazes = 0;
          for (const m of arr) {
            if (!m || !m.data || !Array.isArray(m.data.tiles)) continue;
            const res = ensureInLibrary(m.name || 'Untitled', m.data);
            if (res.added) addedMazes++;
            if (m.id) idMap.set(m.id, res.id);
          }

          let addedGroups = 0;
          if (grpArr.length) {
            const curGroups = loadGroups();
            for (const g of grpArr) {
              if (!g || typeof g.name !== 'string') continue;
              const remappedIds = Array.isArray(g.mazeIds)
                ? g.mazeIds.map((oldId) => idMap.get(oldId) || oldId)
                : [];
              curGroups.unshift({
                id: 'g_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
                name: g.name.trim() || 'Imported Group',
                mazeIds: remappedIds,
                updatedAt: new Date().toISOString(),
              });
              addedGroups++;
            }
            saveGroups(curGroups);
          }

          renderBody();
          toast(t('toastRestored', addedMazes, addedGroups));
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

      const itemKey = item.id || String(idx);
      const isLoaded = state.sessionLoadedIds.has(itemKey);

      const useBtn = makeBtn(isLoaded ? t('loadedBtn') : t('useInGame'), isLoaded ? 'green' : 'blue', async () => {
        if (state.isBusy) return;
        state.isBusy = true;
        useBtn.disabled = true;
        useBtn.textContent = t('loadingBtn');

        const selectedVal = select.value;
        const requestedId = selectedVal === '__NEW__' ? null : Number(selectedVal);

        try {
          const result = await saveMazeToGame(requestedId, item.name, item.data);
          state.sessionLoadedIds.add(itemKey);

          const nextLabel = advanceLibraryTargetBackwards(result.usedTargetId, result.createdMazeId);
          renderBody();

          if (result.usedTargetId === null) {
            toast(t('toastAddedNew', displayName, nextLabel));
          } else {
            const usedSlotIdx = state.gameMazes.findIndex(
              (m) => Number(m.mazeId) === Number(result.usedTargetId)
            );
            toast(t('toastLoadedSlot', displayName, (usedSlotIdx >= 0 ? usedSlotIdx + 1 : state.gameMazes.length), nextLabel));
          }
        } catch (e) {
          useBtn.disabled = false;
          useBtn.textContent = isLoaded ? t('loadedBtn') : t('useInGame');
          toast(t('toastFailed', e.message), true);
        } finally {
          state.isBusy = false;
        }
      }, true);

      actions.appendChild(useBtn);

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
        const [removed] = cur.splice(idx, 1);
        saveLibrary(cur);
        if (removed && removed.id) removeMazeIdFromAllGroups(removed.id);
        renderBody();
        toast(t('toastDeleted'));
      }, true));

      info.append(nameEl, meta, actions);
      card.appendChild(info);
      bodyEl.appendChild(card);
    });
  }

  function pickRandomItems(arr, count) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, Math.min(count, copy.length));
  }

  function renderGroupEditor() {
    const eg = state.editingGroup;
    const lib = loadLibrary();
    const maxSlots = getEffectiveMaxSlots();

    const box = document.createElement('div');
    box.className = 'tt-m-group-card';

    const head = document.createElement('div');
    head.className = 'tt-m-group-head';
    const heading = document.createElement('div');
    heading.className = 'tt-m-name';
    heading.textContent = eg.id ? t('editGroupTitle') : t('createGroupTitle');

    const countBadge = document.createElement('span');
    countBadge.className = 'tt-m-badge';
    countBadge.textContent = t('groupSelectedCount', eg.mazeIds.length, maxSlots);
    head.append(heading, countBadge);

    const nameInput = document.createElement('input');
    nameInput.className = 'tt-m-input';
    nameInput.placeholder = t('groupNamePlaceholder');
    nameInput.maxLength = 32;
    nameInput.value = eg.name || '';
    nameInput.addEventListener('input', () => {
      eg.name = nameInput.value;
    });

    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:12px;color:#5a6470;font-weight:600;';
    hint.textContent = t('groupEmptyHint');

    box.append(head, nameInput, hint);

    if (!lib.length) {
      const note = document.createElement('div');
      note.className = 'tt-m-note';
      note.textContent = t('groupNoLibMaps');
      box.appendChild(note);
    } else {
      const grid = document.createElement('div');
      grid.className = 'tt-m-picker-grid';

      for (const item of lib) {
        const pick = document.createElement('div');
        const selIdx = eg.mazeIds.indexOf(item.id);
        pick.className = 'tt-m-pick-item' + (selIdx >= 0 ? ' selected' : '');

        pick.appendChild(createPreviewCanvas(item.data, 68, 44));

        const info = document.createElement('div');
        info.className = 'tt-m-info';
        const nm = document.createElement('div');
        nm.className = 'tt-m-name';
        nm.style.fontSize = '12px';
        nm.textContent = item.name || t('unnamed');
        const dims = item.data?.tiles ? `${item.data.tiles.length}×${item.data.tiles[0]?.length || 0}` : '?';
        const mt = document.createElement('div');
        mt.className = 'tt-m-meta';
        mt.style.fontSize = '11px';
        mt.textContent = `${dims} • ${item.data?.tankSpawns?.length || 0}T`;
        info.append(nm, mt);
        pick.appendChild(info);

        if (selIdx >= 0) {
          const pill = document.createElement('span');
          pill.className = 'tt-m-order-pill';
          pill.textContent = `#${selIdx + 1}`;
          pick.appendChild(pill);
        }

        // Unlimited selection — users can build 8P/4P libraries of any size
        pick.addEventListener('click', () => {
          const curIdx = eg.mazeIds.indexOf(item.id);
          if (curIdx >= 0) {
            eg.mazeIds.splice(curIdx, 1);
          } else {
            eg.mazeIds.push(item.id);
          }
          renderBody();
        });

        grid.appendChild(pick);
      }
      box.appendChild(grid);
    }

    const foot = document.createElement('div');
    foot.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:4px;';
    foot.appendChild(makeBtn(t('cancelBtn'), 'grey', () => {
      state.editingGroup = null;
      renderBody();
    }, true));
    foot.appendChild(makeBtn(t('saveGroupBtn'), 'blue', () => {
      const cleanName = (eg.name || '').trim();
      if (!cleanName) {
        toast(t('errGroupName'), true);
        nameInput.focus();
        return;
      }
      const groups = loadGroups();
      if (eg.id) {
        const idx = groups.findIndex((g) => g.id === eg.id);
        if (idx >= 0) {
          groups[idx] = { ...groups[idx], name: cleanName, mazeIds: [...eg.mazeIds], updatedAt: new Date().toISOString() };
        }
      } else {
        groups.unshift({
          id: 'g_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          name: cleanName,
          mazeIds: [...eg.mazeIds],
          updatedAt: new Date().toISOString(),
        });
      }
      saveGroups(groups);
      state.editingGroup = null;
      renderBody();
      toast(t('toastGroupSaved', cleanName));
    }, true));

    box.appendChild(foot);
    bodyEl.appendChild(box);
  }

  function renderGroupView() {
    const groups = loadGroups();
    const grp = groups.find((g) => g.id === state.viewingGroupId);
    if (!grp) {
      state.viewingGroupId = null;
      state.groupPickIds = [];
      renderGroupsTab();
      return;
    }

    const resolved = resolveGroupMazes(grp, loadLibrary());
    const validIds = new Set(resolved.map((m) => m.id));
    state.groupPickIds = state.groupPickIds.filter((id) => validIds.has(id));

    const maxSlots = getEffectiveMaxSlots();
    const randCount = Math.min(maxSlots, resolved.length);

    const headerRow = document.createElement('div');
    headerRow.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;';

    const left = document.createElement('div');
    left.style.cssText = 'display:flex;gap:8px;align-items:center;min-width:0;';
    left.appendChild(makeBtn(t('backGroupsBtn'), 'grey', () => {
      if (state.isBusy) return;
      state.viewingGroupId = null;
      state.groupPickIds = [];
      renderBody();
    }, true));

    const nameEl = document.createElement('div');
    nameEl.className = 'tt-m-name';
    nameEl.textContent = grp.name || t('unnamed');

    const badge = document.createElement('span');
    badge.className = 'tt-m-badge' + (resolved.length === 0 ? ' tt-m-badge-empty' : '');
    badge.textContent = t('groupMapsCount', resolved.length);
    left.append(nameEl, badge);

    const right = document.createElement('div');
    right.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';

    const loadSelBtn = makeBtn(t('loadSelectedBtn', state.groupPickIds.length), 'green', async () => {
      if (state.isBusy || !state.groupPickIds.length) return;
      state.isBusy = true;
      loadSelBtn.disabled = true;
      const origLabel = loadSelBtn.textContent;
      const byId = new Map(resolved.map((m) => [m.id, m]));
      const chosen = state.groupPickIds.map((id) => byId.get(id)).filter(Boolean);
      try {
        const res = await applyMapGroup(chosen, (msg) => {
          loadSelBtn.textContent = msg;
        });
        toast(t('toastSelectedLoaded', grp.name, res.loadedCount));
        state.groupPickIds = [];
        renderBody();
      } catch (e) {
        loadSelBtn.disabled = false;
        loadSelBtn.textContent = origLabel;
        toast(t('toastFailed', e.message), true);
      } finally {
        state.isBusy = false;
      }
    }, true);
    if (!state.groupPickIds.length) loadSelBtn.disabled = true;
    right.appendChild(loadSelBtn);

    if (randCount > 0) {
      const randBtn = makeBtn(t('randomGroupBtn', randCount), 'blue', async () => {
        if (state.isBusy) return;
        state.isBusy = true;
        randBtn.disabled = true;
        const origLabel = randBtn.textContent;
        const picked = pickRandomItems(resolved, randCount);
        try {
          const res = await applyMapGroup(picked, (msg) => {
            randBtn.textContent = msg;
          });
          toast(t('toastRandomLoaded', grp.name, res.loadedCount));
          renderBody();
        } catch (e) {
          randBtn.disabled = false;
          randBtn.textContent = origLabel;
          toast(t('toastFailed', e.message), true);
        } finally {
          state.isBusy = false;
        }
      }, true);
      right.appendChild(randBtn);
    }

    if (state.groupPickIds.length) {
      right.appendChild(makeBtn(t('clearSelBtn'), 'grey', () => {
        if (state.isBusy) return;
        state.groupPickIds = [];
        renderBody();
      }, true));
    }

    right.appendChild(makeBtn(t('editBtn'), 'grey', () => {
      if (state.isBusy) return;
      state.editingGroup = {
        id: grp.id,
        name: grp.name || '',
        mazeIds: resolved.map((m) => m.id),
      };
      renderBody();
    }, true));

    headerRow.append(left, right);
    bodyEl.appendChild(headerRow);

    if (!resolved.length) {
      const n = document.createElement('div');
      n.className = 'tt-m-note';
      n.textContent = t('groupEmptyHint');
      bodyEl.appendChild(n);
      return;
    }

    const hint = document.createElement('div');
    hint.style.cssText = 'font-size:12px;color:#5a6470;font-weight:600;';
    hint.textContent = t('pickHint', maxSlots);
    bodyEl.appendChild(hint);

    const grid = document.createElement('div');
    grid.className = 'tt-m-picker-grid';
    grid.style.maxHeight = 'none';

    for (const item of resolved) {
      const pick = document.createElement('div');
      const selIdx = state.groupPickIds.indexOf(item.id);
      pick.className = 'tt-m-pick-item' + (selIdx >= 0 ? ' selected' : '');

      pick.appendChild(createPreviewCanvas(item.data, 72, 46));

      const info = document.createElement('div');
      info.className = 'tt-m-info';
      const displayName = item.name || t('unnamed');
      const nm = document.createElement('div');
      nm.className = 'tt-m-name';
      nm.style.fontSize = '12px';
      nm.textContent = displayName;
      const dims = item.data?.tiles ? `${item.data.tiles.length}×${item.data.tiles[0]?.length || 0}` : '?';
      const mt = document.createElement('div');
      mt.className = 'tt-m-meta';
      mt.style.fontSize = '11px';
      mt.textContent = `${dims} • ${item.data?.tankSpawns?.length || 0}T`;

      const row = document.createElement('div');
      row.style.cssText = 'margin-top:4px;';
      const isLoaded = state.sessionLoadedIds.has(item.id);
      const useBtn = makeBtn(isLoaded ? t('loadedBtn') : t('useShortBtn'), isLoaded ? 'green' : 'blue', async (e) => {
        e.stopPropagation();
        if (state.isBusy) return;
        state.isBusy = true;
        useBtn.disabled = true;
        useBtn.textContent = t('loadingBtn');
        const targetVal = state.libTargetSlot || getDefaultTargetValue();
        const requestedId = targetVal === '__NEW__' ? null : Number(targetVal);
        try {
          const result = await saveMazeToGame(requestedId, item.name, item.data);
          state.sessionLoadedIds.add(item.id);
          const nextLabel = advanceLibraryTargetBackwards(result.usedTargetId, result.createdMazeId);
          renderBody();
          if (result.usedTargetId === null) {
            toast(t('toastAddedNew', displayName, nextLabel));
          } else {
            const usedSlotIdx = state.gameMazes.findIndex((m) => Number(m.mazeId) === Number(result.usedTargetId));
            toast(t('toastLoadedSlot', displayName, (usedSlotIdx >= 0 ? usedSlotIdx + 1 : state.gameMazes.length), nextLabel));
          }
        } catch (err) {
          useBtn.disabled = false;
          useBtn.textContent = isLoaded ? t('loadedBtn') : t('useShortBtn');
          toast(t('toastFailed', err.message), true);
        } finally {
          state.isBusy = false;
        }
      }, true);
      useBtn.style.cssText = 'padding:2px 8px;font-size:11px;';
      row.appendChild(useBtn);

      info.append(nm, mt, row);
      pick.appendChild(info);

      if (selIdx >= 0) {
        const pill = document.createElement('span');
        pill.className = 'tt-m-order-pill';
        pill.textContent = `#${selIdx + 1}`;
        pick.appendChild(pill);
      }

      pick.addEventListener('click', () => {
        if (state.isBusy) return;
        const curIdx = state.groupPickIds.indexOf(item.id);
        if (curIdx >= 0) {
          state.groupPickIds.splice(curIdx, 1);
        } else {
          if (state.groupPickIds.length >= maxSlots) {
            toast(t('groupLimitWarn', maxSlots), true);
            return;
          }
          state.groupPickIds.push(item.id);
        }
        renderBody();
      });

      grid.appendChild(pick);
    }

    bodyEl.appendChild(grid);
  }

  function renderGroupsTab() {
    if (state.editingGroup) {
      renderGroupEditor();
      return;
    }
    if (state.viewingGroupId) {
      renderGroupView();
      return;
    }

    const topRow = document.createElement('div');
    topRow.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;';

    const leftBtns = document.createElement('div');
    leftBtns.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';
    leftBtns.appendChild(makeBtn(t('newGroupBtn'), 'blue', () => {
      state.editingGroup = { id: null, name: '', mazeIds: [] };
      renderBody();
    }, true));
    leftBtns.appendChild(makeBtn(t('saveCurrentGroupBtn'), 'grey', startSaveCurrentAsGroup, true));

    const clearBtn = makeBtn(t('clearInGameBtn'), 'red', () => runClearAllInGame(clearBtn), true);
    topRow.append(leftBtns, clearBtn);
    bodyEl.appendChild(topRow);

    const groups = loadGroups();
    if (!groups.length) {
      const n = document.createElement('div');
      n.className = 'tt-m-note';
      n.textContent = t('groupsEmpty');
      bodyEl.appendChild(n);
      return;
    }

    const lib = loadLibrary();
    const maxSlots = getEffectiveMaxSlots();

    groups.forEach((grp, idx) => {
      const resolved = resolveGroupMazes(grp, lib);
      const isOverLimit = resolved.length > maxSlots;
      const card = document.createElement('div');
      card.className = 'tt-m-group-card';

      const head = document.createElement('div');
      head.className = 'tt-m-group-head';

      const titleWrap = document.createElement('div');
      titleWrap.style.cssText = 'display:flex;align-items:center;gap:8px;min-width:0;';
      const nameEl = document.createElement('div');
      nameEl.className = 'tt-m-name';
      nameEl.textContent = grp.name || t('unnamed');

      const badge = document.createElement('span');
      badge.className = 'tt-m-badge' + (resolved.length === 0 ? ' tt-m-badge-empty' : '');
      badge.textContent = t('groupMapsCount', resolved.length);
      titleWrap.append(nameEl, badge);

      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';

      if (isOverLimit) {
        actions.appendChild(makeBtn(t('openGroupBtn'), 'blue', () => {
          if (state.isBusy) return;
          state.viewingGroupId = grp.id;
          state.groupPickIds = [];
          renderBody();
        }, true));

        const randBtn = makeBtn(t('randomGroupBtn', maxSlots), 'green', async () => {
          if (state.isBusy) return;
          state.isBusy = true;
          randBtn.disabled = true;
          const origLabel = randBtn.textContent;
          try {
            const res = await applyMapGroup(pickRandomItems(resolved, maxSlots), (msg) => {
              randBtn.textContent = msg;
            });
            toast(t('toastRandomLoaded', grp.name, res.loadedCount));
            renderBody();
          } catch (e) {
            randBtn.disabled = false;
            randBtn.textContent = origLabel;
            toast(t('toastFailed', e.message), true);
          } finally {
            state.isBusy = false;
          }
        }, true);
        actions.appendChild(randBtn);

        const firstBtn = makeBtn(t('firstGroupBtn', maxSlots), 'grey', async () => {
          if (state.isBusy) return;
          state.isBusy = true;
          firstBtn.disabled = true;
          const origLabel = firstBtn.textContent;
          try {
            const res = await applyMapGroup(resolved.slice(0, maxSlots), (msg) => {
              firstBtn.textContent = msg;
            });
            toast(t('toastGroupLoaded', grp.name, res.loadedCount));
            renderBody();
          } catch (e) {
            firstBtn.disabled = false;
            firstBtn.textContent = origLabel;
            toast(t('toastFailed', e.message), true);
          } finally {
            state.isBusy = false;
          }
        }, true);
        actions.appendChild(firstBtn);
      } else {
        const loadBtn = makeBtn(t('loadGroupBtn'), 'green', async () => {
          if (state.isBusy) return;
          state.isBusy = true;
          loadBtn.disabled = true;
          const origLabel = loadBtn.textContent;
          try {
            const res = await applyMapGroup(resolved, (msg) => {
              loadBtn.textContent = msg;
            });
            if (res.truncated) {
              toast(t('toastGroupPartialLimit', grp.name, res.loadedCount));
            } else {
              toast(t('toastGroupLoaded', grp.name, res.loadedCount));
            }
            renderBody();
          } catch (e) {
            loadBtn.disabled = false;
            loadBtn.textContent = origLabel;
            toast(t('toastFailed', e.message), true);
          } finally {
            state.isBusy = false;
          }
        }, true);
        actions.appendChild(loadBtn);

        if (resolved.length > 0) {
          actions.appendChild(makeBtn(t('openShortBtn'), 'grey', () => {
            if (state.isBusy) return;
            state.viewingGroupId = grp.id;
            state.groupPickIds = [];
            renderBody();
          }, true));
        }
      }

      const editBtn = makeBtn(t('editBtn'), 'grey', () => {
        if (state.isBusy) return;
        state.editingGroup = {
          id: grp.id,
          name: grp.name || '',
          mazeIds: resolved.map((m) => m.id),
        };
        renderBody();
      }, true);

      const delBtn = makeBtn(t('delete'), 'red', () => {
        if (state.isBusy) return;
        const cur = loadGroups();
        cur.splice(idx, 1);
        saveGroups(cur);
        renderBody();
        toast(t('toastGroupDeleted'));
      }, true);

      actions.append(editBtn, delBtn);
      head.append(titleWrap, actions);
      card.appendChild(head);

      if (resolved.length) {
        const thumbs = document.createElement('div');
        thumbs.className = 'tt-m-thumbs-row';
        const showCount = Math.min(resolved.length, 6);
        for (let i = 0; i < showCount; i++) {
          const wrap = createPreviewCanvas(resolved[i].data, 76, 48);
          wrap.title = resolved[i].name || t('unnamed');
          thumbs.appendChild(wrap);
        }
        if (resolved.length > showCount) {
          const more = document.createElement('span');
          more.className = 'tt-m-more-pill';
          more.textContent = t('groupMoreBadge', resolved.length - showCount);
          thumbs.appendChild(more);
        }
        card.appendChild(thumbs);
      }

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
    state.gameMazes.forEach((m, i) => {
      const opt = document.createElement('option');
      opt.value = String(m.mazeId);
      opt.textContent = t('replaceOption', i + 1, m.name || t('unnamed'), m.mazeId);
      targetSelect.appendChild(opt);
    });
    if (!canAppend) targetSelect.appendChild(newOpt);

    const libOpt = document.createElement('option');
    libOpt.value = '__LIB__';
    libOpt.textContent = t('saveLibOnly');
    targetSelect.appendChild(libOpt);

    targetSelect.value = getDefaultTargetValue();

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
        const res = await saveMazeToGame(mazeId, finalName, data);
        if (res.liveRefreshed) {
          closeModal();
          toast(t('toastImportedInstant', finalName));
        } else {
          toast(t('toastImportedReopen', finalName));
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
