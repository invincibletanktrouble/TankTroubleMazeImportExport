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
            try { ensureOverlayEditHooks(val); } catch (_) {}
            try { delete Object.prototype.MazeCreatorOverlay; } catch (_) {}
          }
        },
      });
    }
  } catch (_) {}

  const VERSION = '2.1.0';
  const REPO_URL = 'https://github.com/invincibletanktrouble/TankTroubleMazeImportExport';

  // Original storage keys preserved for seamless v1.x -> v2.0 upgrade
  const LIBRARY_KEY = 'tt_custom_maze_vault_v1';
  const GROUPS_KEY = 'tt_custom_maze_groups_v1';
  const LANG_KEY = 'tt_maze_lang_v1';
  const THEME_KEY = 'tt_maze_theme_v1';
  const ROTATION_SETTINGS_KEY = 'tt_maze_rotation_settings_v1';
  const SLOT_BACKUP_PREFIX = 'tt_custom_maze_slot_backup_v1:';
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
  const MAX_MAZE_WIDTH = 16;
  const MAX_MAZE_HEIGHT = 10;
  const PREMIUM_MAX_SLOTS = 20;
  const ROTATION_SLOT_COUNT = 3;
  const ROTATION_COOLDOWN_MS = 4000;

  const LANG_ORDER = ['en', 'zh', 'vi', 'ru'];
  const LANG_OPTIONS = [
    { code: 'en', short: 'EN', label: 'English' },
    { code: 'zh', short: '中文', label: '中文' },
    { code: 'vi', short: 'VI', label: 'Tiếng Việt' },
    { code: 'ru', short: 'RU', label: 'Русский' },
  ];

  const I18N = {
    en: {
      langBtn: 'EN',
      langTooltip: 'Switch Language (EN / 中文 / Tiếng Việt / Русский)',
      themeDark: 'Dark',
      themeLight: 'Light',
      themeTooltip: 'Toggle Dark / Light Theme',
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
      confirmClearAll: 'Clear all current in-game mazes? They will be backed up to My Library first.',
      unnamed: '(Unnamed)',
      sizeMeta: (dims, tanks, crates) =>
        `Size: ${dims} • ${tanks} Tank${tanks === 1 ? '' : 's'} • ${crates} Crate${crates === 1 ? '' : 's'}`,
      copyCode: 'Copy Code',
      downloadJson: 'Download .JSON',
      saveToLib: 'Save to Library',
      replaceInGame: 'Target slot:',
      slotChip: (num, name) => `#${num} ${name}`,
      slotFreeChip: '+ New Slot',
      slotOption: (num, name, id) => `Slot ${num}: ${name} (#${id})`,
      addAsNew: '+ Add as New Maze (free slot)',
      exportAll: 'Export All',
      restoreFile: 'Restore File',
      searchPlaceholder: 'Search library...',
      sortRecent: 'Newest First',
      sortName: 'Name A–Z',
      allGroupsOpt: 'All Groups',
      noSearchMatches: 'No mazes match your search or group filter.',
      libEmpty: 'Your library is empty. Save mazes from "In-Game Mazes" or add them via "Import Maze".',
      useInGame: 'Use in Game',
      loadingBtn: 'Loading...',
      loadedBtn: 'Loaded ✓',
      renameBtn: 'Rename',
      renamePrompt: 'Rename maze:',
      errEmptyMazeName: 'Please enter a maze name.',
      toastRenamed: (name) => `Renamed to "${name}"!`,
      editLibBanner: (name) => `Editing Library Maze: "${name}" — Save updates My Library`,
      newMazeBtn: '+ New Maze',
      newLibBanner: 'Creating New Library Maze — Save adds to My Library',
      toastLibCreated: (name) => `Added "${name}" to My Library!`,
      toastLibEdited: (name) => `Saved changes to "${name}" in My Library!`,
      errEmptyMazeEdit: 'Maze has no tiles. Add at least one tile before saving.',
      errEditorUnavailable: 'Maze Creator editor is not ready. Please reopen Maze Creator.',
      confirmDeleteMaze: (name) => `Delete "${name}" from My Library? It will also be removed from groups.`,
      confirmDeleteGroup: (name) => `Delete group "${name}"? Its mazes will stay in My Library.`,
      jsonShort: '.JSON',
      delete: 'Delete',
      newGroupBtn: '+ New Group',
      saveCurrentGroupBtn: 'Save Current In-Game',
      clearInGameBtn: 'Clear In-Game',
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
      rotTitle: 'Round Auto-Rotate',
      rotBadgeOn: 'ON',
      rotBadgeOff: 'OFF',
      rotPoolLabel: 'Pool:',
      rotAllGroups: 'All Groups',
      rotAllLibrary: 'All Library',
      rotNoMatchingGroups: 'No matching groups',
      rotShuffleBtn: 'Swap 1 Now',
      rotEnableBtn: 'Enable Auto-Rotate',
      rotDisableBtn: 'Stop Auto-Rotate',
      rotRestoreBtn: 'Restore Original Slots',
      rotStatusOff: 'Replaces 1 used map (#1–#max) with a random map after each round.',
      rotStatusWaiting: 'Waiting for one of your maps to be played...',
      rotStatusUpdating: (g) => `Swapping slots from "${g}"...`,
      rotStatusLoaded: 'Replaced 1 random map.',
      rotStatusStopped: (msg) => `Stopped: ${msg}`,
      rotStatusRestored: 'Original slots restored.',
      rotLastLoaded: (g, names) => (g ? `Last (${g}): ${names}` : `Last: ${names}`),
      rotNeed3Mazes: 'Pick groups with at least 1 library maze.',
      rotNeed3Slots: 'Could not confirm any maze slots on this account.',
      rotPlayerChanged: 'Account changed — Auto-Rotate stopped.',
      rotNoBackup: 'No original-slot backup found for this account.',
      rotConfirmRestore: (n, dt) => `Restore ${n} original slot(s) backed up on ${dt}? Current in-game slots will be replaced.`,
      rotEnabledToast: 'Auto-Rotate enabled! Original slots backed up locally.',
      rotDisabledToast: 'Auto-Rotate stopped.',
      rotRandomDoneToast: 'Replaced 1 map with a random library maze!',
      rotRestoredToast: 'Restored original in-game slots!',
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
      favOnlyOpt: (n) => `★ Favorites (${n})`,
      favTooltipAdd: 'Add to Favorites',
      favTooltipRemove: 'Remove from Favorites',
      duplicateBtn: 'Duplicate',
      toastDuplicated: (name) => `Duplicated as "${name}"!`,
      pngShort: 'PNG',
      toastPngDown: 'PNG image downloaded!',
      toastPngFail: (m) => `PNG export failed: ${m}`,
      colorsBtn: 'Colors',
      colorsTitle: 'Swap Maze Colors',
      colorFloorLabel: 'Floor Color',
      colorWallLabel: 'Wall Color',
      colorKeep: 'Keep',
      colorShuffleBtn: 'Shuffle Colors',
      colorRandomBtn: 'Random Solid',
      colorSwapFWBtn: 'Swap F ↔ W',
      colorResetBtn: 'Reset',
      colorApplyBtn: 'Apply',
      toastColorsUpdated: (name) => `Updated colors for "${name}"!`,
      toastColorsApplied: 'Colors applied to editor!',
      edMirrorLR: '⇆ Mirror L→R',
      edMirrorTB: '⇅ Mirror T→B',
      edRotate90: '⟳ Rotate 90°',
      edColors: 'Colors',
      edRandom: '🎲 Random',
      randomMazeBtn: '🎲 Random Maze',
      toastRandomMaze: (dims, tanks) => `Generated random ${dims} maze (${tanks} tanks)!`,
      toastMirroredLR: (t) => `Mirrored Left→Right (${t} tank${t === 1 ? '' : 's'})!`,
      toastMirroredTB: (t) => `Mirrored Top→Bottom (${t} tank${t === 1 ? '' : 's'})!`,
      toastRotated90: 'Rotated 90° clockwise!',
      errEmptyTransform: 'Add at least one tile before using editor tools.',
      errRotateTooBig: (w, h) => `Cannot rotate: ${w}×${h} exceeds TankTrouble's 16×10 limit.`,
      edLibraryBtn: 'Library',
      autoGroupsBtn: '⚡ Auto Groups',
      autoBadge: 'AUTO',
      autoGrp2p: '2P Maps',
      autoGrp4p: '4P Maps',
      autoGrp6p: '6P Maps',
      autoGrp8p: '8P Maps',
      autoGrpFav: '★ Favorites',
      toastAutoGroupsReady: (created, synced) =>
        created
          ? `Created ${created} Auto Group(s) & synced ${synced} total!`
          : `Synced all ${synced} Auto Groups!`,
      toastMirroredDoubledLR: (dims, t) => `Mirrored L→R to ${dims} (${t} tank${t === 1 ? '' : 's'})!`,
      toastMirroredDoubledTB: (dims, t) => `Mirrored T→B to ${dims} (${t} tank${t === 1 ? '' : 's'})!`,
      rotTankAny: 'Tanks: Any',
      rotTank2to4: '2–4 Tanks',
      rotTank4plus: '4+ Tanks',
      rotTank6plus: '6+ Tanks',
      rotPoolReady: (n) => `${n} ready`,
      rotNoTankMatch: 'No mazes match the selected tank-count filter.',
      dropzoneTitle: 'Drag & drop .JSON / .TXT files here',
      dropzoneSub: 'Supports single files, multiple files, library packs, or multi-line TTMAZE1:... codes',
      bulkSummary: (n, sk) =>
        sk ? `Bulk Import: ${n} ready • ${sk} skipped` : `Bulk Import: ${n} maze(s) ready`,
      bulkSaveLib: 'Save All to My Library',
      bulkSaveLibAndGroup: 'Save to My Library + New Group',
      bulkGroupPlaceholder: 'New group name',
      bulkDefaultGroupName: (n) => `Imported Pack (${n})`,
      bulkImportBtn: (n) => `Import All (${n})`,
      toastBulkImported: (added, total, grpName) =>
        grpName
          ? `Imported ${added} new (${total} total) into group "${grpName}"!`
          : `Imported ${added} new maze(s) (${total} total checked)!`,
      promptCopy: 'Copy share code:',
    },
    zh: {
      langBtn: '中文',
      langTooltip: '切换语言 (EN / 中文 / Tiếng Việt / Русский)',
      themeDark: '深色',
      themeLight: '浅色',
      themeTooltip: '切换深色 / 浅色主题',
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
      confirmClearAll: '确定清空当前所有游戏内地图吗？清空前会自动备份到地图库。',
      unnamed: '（未命名）',
      sizeMeta: (dims, tanks, crates) => `尺寸: ${dims} • ${tanks} 坦克 • ${crates} 武器箱`,
      copyCode: '复制代码',
      downloadJson: '下载 .JSON',
      saveToLib: '存入地图库',
      replaceInGame: '目标槽位：',
      slotChip: (num, name) => `#${num} ${name}`,
      slotFreeChip: '+ 空槽位',
      slotOption: (num, name, id) => `槽位 ${num}: ${name} (#${id})`,
      addAsNew: '+ 新建地图（空位）',
      exportAll: '导出全部',
      restoreFile: '导入备份',
      searchPlaceholder: '搜索地图库...',
      sortRecent: '最新添加',
      sortName: '名称 A–Z',
      allGroupsOpt: '全部地图组',
      noSearchMatches: '没有符合搜索或筛选条件的地图。',
      libEmpty: '地图库为空。请从“游戏内地图”保存，或通过“导入地图”添加。',
      useInGame: '载入到游戏',
      loadingBtn: '载入中...',
      loadedBtn: '已载入 ✓',
      renameBtn: '重命名',
      renamePrompt: '重命名地图：',
      errEmptyMazeName: '请输入地图名称。',
      toastRenamed: (name) => `已重命名为“${name}”！`,
      editLibBanner: (name) => `正在编辑地图库地图：“${name}” — 点击保存将更新地图库`,
      newMazeBtn: '+ 新建地图',
      newLibBanner: '正在新建地图库地图 — 点击保存将存入我的地图库',
      toastLibCreated: (name) => `已将“${name}”添加到我的地图库！`,
      toastLibEdited: (name) => `已保存“${name}”的修改到我的地图库！`,
      errEmptyMazeEdit: '地图为空，请至少放置一个地块后再保存。',
      errEditorUnavailable: '地图编辑器尚未就绪，请重新打开地图编辑器。',
      confirmDeleteMaze: (name) => `确定从地图库删除“${name}”吗？它也会从所属地图组中移除。`,
      confirmDeleteGroup: (name) => `确定删除地图组“${name}”吗？里面的地图仍会保留在地图库中。`,
      jsonShort: '.JSON',
      delete: '删除',
      newGroupBtn: '+ 新建地图组',
      saveCurrentGroupBtn: '保存当前游戏地图',
      clearInGameBtn: '清空游戏地图',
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
      rotTitle: '回合自动轮换',
      rotBadgeOn: '开启',
      rotBadgeOff: '关闭',
      rotPoolLabel: '抽取范围：',
      rotAllGroups: '全部地图组',
      rotAllLibrary: '全部地图库',
      rotNoMatchingGroups: '无匹配分组',
      rotShuffleBtn: '立即替换 1 张',
      rotEnableBtn: '开启自动轮换',
      rotDisableBtn: '停止自动轮换',
      rotRestoreBtn: '恢复原始槽位',
      rotStatusOff: '每回合后将已使用的地图（#1–#max）替换为 1 张随机地图。',
      rotStatusWaiting: '正在等待你的自定义地图被选中...',
      rotStatusUpdating: (g) => `正在从“${g}”更新槽位...`,
      rotStatusLoaded: '已替换 1 张随机地图。',
      rotStatusStopped: (msg) => `已停止：${msg}`,
      rotStatusRestored: '已恢复原始槽位。',
      rotLastLoaded: (g, names) => (g ? `上次 (${g})：${names}` : `上次：${names}`),
      rotNeed3Mazes: '请选择至少包含 1 张地图的分组。',
      rotNeed3Slots: '无法确认当前账号拥有可用的地图槽位。',
      rotPlayerChanged: '检测到账号切换，已停止自动轮换。',
      rotNoBackup: '未找到当前账号的原始槽位备份。',
      rotConfirmRestore: (n, dt) => `确定恢复备份于 ${dt} 的 ${n} 张原始槽位地图吗？当前游戏槽位将被替换。`,
      rotEnabledToast: '自动轮换已开启！原槽位已自动备份到本地。',
      rotDisabledToast: '自动轮换已停止。',
      rotRandomDoneToast: '已用随机地图替换 1 个槽位！',
      rotRestoredToast: '已恢复原始游戏槽位！',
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
      favOnlyOpt: (n) => `★ 仅收藏 (${n})`,
      favTooltipAdd: '加入收藏',
      favTooltipRemove: '取消收藏',
      duplicateBtn: '复制副本',
      toastDuplicated: (name) => `已复制为“${name}”！`,
      pngShort: 'PNG',
      toastPngDown: 'PNG 图片已下载！',
      toastPngFail: (m) => `PNG 导出失败：${m}`,
      colorsBtn: '配色',
      colorsTitle: '一键替换地图配色',
      colorFloorLabel: '地板颜色',
      colorWallLabel: '墙壁颜色',
      colorKeep: '保持原色',
      colorShuffleBtn: '随机打乱配色',
      colorRandomBtn: '随机纯色',
      colorSwapFWBtn: '地板 ↔ 墙壁',
      colorResetBtn: '重置',
      colorApplyBtn: '应用',
      toastColorsUpdated: (name) => `已更新“${name}”的配色！`,
      toastColorsApplied: '配色已应用到编辑器！',
      edMirrorLR: '⇆ 左右镜像',
      edMirrorTB: '⇅ 上下镜像',
      edRotate90: '⟳ 旋转 90°',
      edColors: '配色',
      edRandom: '🎲 随机生成',
      randomMazeBtn: '🎲 随机地图',
      toastRandomMaze: (dims, tanks) => `已生成随机 ${dims} 地图（${tanks} 坦克）！`,
      toastMirroredLR: (t) => `已左右镜像（${t} 辆坦克）！`,
      toastMirroredTB: (t) => `已上下镜像（${t} 辆坦克）！`,
      toastRotated90: '已顺时针旋转 90°！',
      errEmptyTransform: '请先放置至少一个地块后再使用编辑工具。',
      errRotateTooBig: (w, h) => `无法旋转：${w}×${h} 超出 TankTrouble 的 16×10 上限。`,
      edLibraryBtn: '地图库',
      autoGroupsBtn: '⚡ 自动分组',
      autoBadge: '自动',
      autoGrp2p: '2P 地图',
      autoGrp4p: '4P 地图',
      autoGrp6p: '6P 地图',
      autoGrp8p: '8P 地图',
      autoGrpFav: '★ 我的收藏',
      toastAutoGroupsReady: (created, synced) =>
        created
          ? `已创建 ${created} 个自动分组并同步共 ${synced} 个分组！`
          : `已同步全部 ${synced} 个自动分组！`,
      toastMirroredDoubledLR: (dims, t) => `已左右镜像扩展为 ${dims}（${t} 辆坦克）！`,
      toastMirroredDoubledTB: (dims, t) => `已上下镜像扩展为 ${dims}（${t} 辆坦克）！`,
      rotTankAny: '坦克：不限',
      rotTank2to4: '2–4 坦克',
      rotTank4plus: '4+ 坦克',
      rotTank6plus: '6+ 坦克',
      rotPoolReady: (n) => `${n} 张可用`,
      rotNoTankMatch: '没有符合所选坦克数量筛选的地图。',
      dropzoneTitle: '拖拽 .JSON / .TXT 文件到这里',
      dropzoneSub: '支持单文件、多文件、备份包或多行 TTMAZE1:... 分享码',
      bulkSummary: (n, sk) =>
        sk ? `批量导入：${n} 张就绪 • 跳过 ${sk} 个` : `批量导入：${n} 张地图就绪`,
      bulkSaveLib: '全部保存到我的地图库',
      bulkSaveLibAndGroup: '保存到地图库 + 新建地图组',
      bulkGroupPlaceholder: '新地图组名称',
      bulkDefaultGroupName: (n) => `导入合集 (${n})`,
      bulkImportBtn: (n) => `全部导入 (${n})`,
      toastBulkImported: (added, total, grpName) =>
        grpName
          ? `已导入 ${added} 张新地图（共 ${total} 张）到地图组“${grpName}”！`
          : `已导入 ${added} 张新地图（共检查 ${total} 张）！`,
      promptCopy: '复制分享码：',
    },
    vi: {
      langBtn: 'VI',
      langTooltip: 'Đổi ngôn ngữ (EN / 中文 / Tiếng Việt / Русский)',
      themeDark: 'Tối',
      themeLight: 'Sáng',
      themeTooltip: 'Chuyển giao diện Tối / Sáng',
      barExport: 'Xuất Map',
      barImport: 'Nhập Map',
      barLibrary: (n) => `Thư viện (${n})`,
      barGroups: (n) => `Nhóm (${n})`,
      title: 'Maze Creator — Xuất / Nhập',
      refresh: 'Làm mới',
      tabGame: 'Map trong game',
      tabLibrary: 'Thư viện Map',
      tabGroups: 'Nhóm Map',
      tabImport: 'Nhập Map',
      noGameMazes: 'Chưa tải được map trong game. Hãy bấm "Làm mới" hoặc nạp một Nhóm Map.',
      currentGameMazes: (n, max) =>
        max ? `${n} / ${max} map trong game` : `${n} map hiện tại trong game`,
      backupAll: 'Sao lưu tất cả',
      saveAsGroup: 'Lưu thành Nhóm',
      clearAllBtn: 'Xóa hết',
      confirmClearAll: 'Xóa tất cả map trong game? Map sẽ được tự động sao lưu vào Thư viện trước.',
      unnamed: '(Chưa đặt tên)',
      sizeMeta: (dims, tanks, crates) => `Kích thước: ${dims} • ${tanks} Xe tăng • ${crates} Hộp`,
      copyCode: 'Sao chép mã',
      downloadJson: 'Tải .JSON',
      saveToLib: 'Lưu vào Thư viện',
      replaceInGame: 'Ô nạp vào:',
      slotChip: (num, name) => `#${num} ${name}`,
      slotFreeChip: '+ Ô trống',
      slotOption: (num, name, id) => `Ô ${num}: ${name} (#${id})`,
      addAsNew: '+ Thêm map mới (ô trống)',
      exportAll: 'Xuất tất cả',
      restoreFile: 'Khôi phục file',
      searchPlaceholder: 'Tìm kiếm map...',
      sortRecent: 'Mới nhất',
      sortName: 'Tên A–Z',
      allGroupsOpt: 'Tất cả nhóm',
      noSearchMatches: 'Không tìm thấy map phù hợp.',
      libEmpty: 'Thư viện đang trống. Lưu từ "Map trong game" hoặc thêm qua "Nhập Map".',
      useInGame: 'Dùng trong game',
      loadingBtn: 'Đang nạp...',
      loadedBtn: 'Đã nạp ✓',
      renameBtn: 'Đổi tên',
      renamePrompt: 'Đổi tên map:',
      errEmptyMazeName: 'Vui lòng nhập tên map.',
      toastRenamed: (name) => `Đã đổi tên thành "${name}"!`,
      editLibBanner: (name) => `Đang sửa map Thư viện: "${name}" — Lưu sẽ cập nhật Thư viện`,
      newMazeBtn: '+ Map mới',
      newLibBanner: 'Đang tạo map Thư viện mới — Lưu sẽ thêm vào Thư viện',
      toastLibCreated: (name) => `Đã thêm "${name}" vào Thư viện!`,
      toastLibEdited: (name) => `Đã lưu thay đổi cho "${name}" trong Thư viện!`,
      errEmptyMazeEdit: 'Map chưa có ô nào. Hãy thêm ít nhất 1 ô trước khi lưu.',
      errEditorUnavailable: 'Trình sửa map chưa sẵn sàng. Hãy mở lại Maze Creator.',
      confirmDeleteMaze: (name) => `Xóa "${name}" khỏi Thư viện? Map cũng sẽ bị gỡ khỏi các nhóm.`,
      confirmDeleteGroup: (name) => `Xóa nhóm "${name}"? Các map bên trong vẫn giữ nguyên ở Thư viện.`,
      jsonShort: '.JSON',
      delete: 'Xóa',
      newGroupBtn: '+ Nhóm mới',
      saveCurrentGroupBtn: 'Lưu map đang có',
      clearInGameBtn: 'Xóa map game',
      groupsEmpty: 'Chưa có Nhóm Map nào. Tạo các bộ như "Map 2P", "Map 8P" hoặc nhóm "Trống" để đổi tất cả ô chỉ với 1 click!',
      groupMapsCount: (n) => (n === 0 ? 'Trống (0 Map)' : `${n} Map`),
      groupMoreBadge: (n) => `+${n} nữa`,
      loadGroupBtn: 'Nạp Nhóm',
      editBtn: 'Sửa',
      createGroupTitle: 'Tạo Nhóm Map',
      editGroupTitle: 'Sửa Nhóm Map',
      groupNamePlaceholder: 'Tên nhóm (vd: Map 2P, Map 8P, Trống)',
      groupSelectedCount: (n, max) => `Đã chọn: ${n} map (Số ô: ${max})`,
      groupEmptyHint: 'Thêm bao nhiêu map tùy thích (hoặc 0 cho nhóm Trống). Khi nạp có thể chọn tay hoặc nạp ngẫu nhiên.',
      openGroupBtn: 'Mở / Chọn',
      openShortBtn: 'Mở',
      randomGroupBtn: (n) => `Ngẫu nhiên ${n}`,
      firstGroupBtn: (n) => `${n} map đầu`,
      backGroupsBtn: '← Quay lại',
      loadSelectedBtn: (n) => `Nạp đã chọn (${n})`,
      clearSelBtn: 'Bỏ chọn',
      useShortBtn: 'Dùng',
      pickHint: (max) => `Nhấn để chọn tối đa ${max} map nạp 1 lần, hoặc bấm "Dùng" để nạp lẻ:`,
      toastRandomLoaded: (name, count) => `Đã nạp ${count} map ngẫu nhiên từ "${name}"!`,
      toastSelectedLoaded: (name, count) => `Đã nạp ${count} map đã chọn từ "${name}"!`,
      groupNoLibMaps: 'Thư viện chưa có map. Bạn vẫn có thể lưu nhóm Trống (0 map).',
      saveGroupBtn: 'Lưu Nhóm',
      cancelBtn: 'Hủy',
      groupLimitWarn: (max) => `Đạt giới hạn: tài khoản của bạn hỗ trợ tối đa ${max} map trong game.`,
      rotTitle: 'Tự xoay Map mỗi ván',
      rotBadgeOn: 'BẬT',
      rotBadgeOff: 'TẮT',
      rotPoolLabel: 'Nguồn:',
      rotAllGroups: 'Tất cả nhóm',
      rotAllLibrary: 'Toàn bộ Thư viện',
      rotNoMatchingGroups: 'Không có nhóm phù hợp',
      rotShuffleBtn: 'Đổi 1 map ngay',
      rotEnableBtn: 'Bật Tự xoay',
      rotDisableBtn: 'Tắt Tự xoay',
      rotRestoreBtn: 'Khôi phục ô gốc',
      rotStatusOff: 'Thay 1 map đã dùng (#1–#max) bằng 1 map ngẫu nhiên sau mỗi ván.',
      rotStatusWaiting: 'Đang chờ một map của bạn được chơi...',
      rotStatusUpdating: (g) => `Đang cập nhật ô từ "${g}"...`,
      rotStatusLoaded: 'Đã thay 1 map ngẫu nhiên.',
      rotStatusStopped: (msg) => `Đã dừng: ${msg}`,
      rotStatusRestored: 'Đã khôi phục các ô gốc.',
      rotLastLoaded: (g, names) => (g ? `Gần nhất (${g}): ${names}` : `Gần nhất: ${names}`),
      rotNeed3Mazes: 'Hãy chọn nguồn có ít nhất 1 map trong Thư viện.',
      rotNeed3Slots: 'Không xác nhận được ô map nào trên tài khoản này.',
      rotPlayerChanged: 'Tài khoản đã thay đổi — đã dừng Tự xoay.',
      rotNoBackup: 'Không có bản sao lưu ô gốc cho tài khoản này.',
      rotConfirmRestore: (n, dt) => `Khôi phục ${n} map gốc đã sao lưu lúc ${dt}? Các ô hiện tại sẽ bị ghi đè.`,
      rotEnabledToast: 'Đã bật Tự xoay! Các ô gốc đã được sao lưu cục bộ.',
      rotDisabledToast: 'Đã tắt Tự xoay.',
      rotRandomDoneToast: 'Đã thay 1 map bằng map ngẫu nhiên trong Thư viện!',
      rotRestoredToast: 'Đã khôi phục các ô map gốc!',
      progressBackup: 'Đang sao lưu...',
      progressLoading: (i, total) => `Đang nạp ${i}/${total}...`,
      progressClearing: (i, total) => `Đang xóa ${i}/${total}...`,
      chooseFile: 'Chọn file .JSON',
      pasteHint: 'Hoặc dán mã TTMAZE1:... / JSON vào bên dưới',
      placeholder: 'Dán mã chia sẻ TTMAZE1:... hoặc JSON tại đây...',
      namePlaceholder: 'Tên Map',
      replaceOption: (num, name, id) => `Thay Ô ${num}: ${name} (#${id})`,
      saveLibOnly: 'Chỉ lưu vào Thư viện',
      readyPreview: (w, h, tanks, crates) => `Sẵn sàng nhập!\nKích thước: ${w}×${h} • ${tanks} Xe tăng • ${crates} Hộp`,
      importBtn: 'Nhập Map',
      madeByPrefix: 'Tạo bởi ',
      errEmptyInput: 'Vui lòng dán mã chia sẻ hoặc JSON.',
      errInvalidData: 'Không tìm thấy dữ liệu map TankTrouble hợp lệ.',
      errInvalidGrid: 'Dữ liệu lưới map không hợp lệ.',
      errNoPlayerId: 'Chưa nhận diện được Player ID. Hãy mở lại Maze Creator.',
      errServer: 'Lỗi máy chủ',
      errGroupName: 'Vui lòng nhập tên nhóm.',
      toastRefreshed: (n) => `Đã làm mới ${n} map!`,
      toastRefreshFail: (m) => `Làm mới thất bại: ${m}`,
      toastCopied: (name) => (name ? `Đã sao chép mã chia sẻ của "${name}"!` : 'Đã sao chép mã chia sẻ!'),
      toastJsonDown: 'Đã tải file JSON!',
      toastSavedLib: (name) => `Đã lưu "${name}" vào Thư viện!`,
      toastAlreadyLib: (name) => `"${name}" đã có trong Thư viện.`,
      toastBackupAll: (n) => (n ? `Đã sao lưu ${n} map mới vào Thư viện!` : 'Tất cả map hiện tại đã có trong Thư viện.'),
      toastLibExported: 'Đã tải bản sao lưu Thư viện & Nhóm!',
      toastNoMazeInFile: 'Không tìm thấy map hay nhóm nào trong file này.',
      toastRestored: (m, g) =>
        g ? `Đã khôi phục ${m} map mới & ${g} nhóm!` : `Đã thêm ${m} map vào Thư viện!`,
      toastRestoreFail: (m) => `Khôi phục thất bại: ${m}`,
      toastLoadedSlot: (name, slotNum, nextLabel) =>
        nextLabel
          ? `Đã nạp "${name}" vào Ô ${slotNum}! Tiếp theo: ${nextLabel}`
          : `Đã nạp "${name}" vào Ô ${slotNum}!`,
      toastAddedNew: (name, nextLabel) =>
        nextLabel
          ? `Đã thêm "${name}" làm map mới! Tiếp theo: ${nextLabel}`
          : `Đã thêm "${name}" làm map mới!`,
      toastImportedInstant: (name) => `Đã nhập "${name}" vào Maze Creator!`,
      toastImportedReopen: (name) => `Đã nhập "${name}"! Mở lại Maze Creator để xem.`,
      toastFailed: (m) => `Thất bại: ${m}`,
      toastImportFail: (m) => `Nhập thất bại: ${m}`,
      toastDeleted: 'Đã xóa khỏi Thư viện.',
      toastGroupSaved: (name) => `Đã lưu nhóm "${name}"!`,
      toastGroupDeleted: 'Đã xóa Nhóm Map.',
      toastGroupLoaded: (name, count) =>
        count === 0
          ? `Đã nạp "${name}" — đã xóa sạch map trong game (đã sao lưu vào Thư viện)!`
          : `Đã nạp nhóm "${name}" (${count} map)!`,
      toastGroupPartialLimit: (name, count) =>
        `Đã nạp ${count} map đầu từ "${name}" (đạt giới hạn ô tài khoản).`,
      toastClearedAll: 'Đã xóa toàn bộ map trong game (đã sao lưu vào Thư viện)!',
      toastCurrentSavedGroup: (name, n) => `Đã lưu ${n} map trong game thành nhóm "${name}"!`,
      toastNoGameToSave: 'Không có map nào trong game để lưu thành nhóm.',
      favOnlyOpt: (n) => `★ Yêu thích (${n})`,
      favTooltipAdd: 'Thêm vào Yêu thích',
      favTooltipRemove: 'Bỏ Yêu thích',
      duplicateBtn: 'Nhân bản',
      toastDuplicated: (name) => `Đã nhân bản thành "${name}"!`,
      pngShort: 'PNG',
      toastPngDown: 'Đã tải ảnh PNG!',
      toastPngFail: (m) => `Xuất PNG thất bại: ${m}`,
      colorsBtn: 'Màu sắc',
      colorsTitle: 'Đổi màu Map',
      colorFloorLabel: 'Màu sàn',
      colorWallLabel: 'Màu tường',
      colorKeep: 'Giữ nguyên',
      colorShuffleBtn: 'Đảo màu',
      colorRandomBtn: 'Ngẫu nhiên',
      colorSwapFWBtn: 'Đổi Sàn ↔ Tường',
      colorResetBtn: 'Đặt lại',
      colorApplyBtn: 'Áp dụng',
      toastColorsUpdated: (name) => `Đã cập nhật màu cho "${name}"!`,
      toastColorsApplied: 'Đã áp dụng màu vào trình sửa!',
      edMirrorLR: '⇆ Đối xứng Trái→Phải',
      edMirrorTB: '⇅ Đối xứng Trên→Dưới',
      edRotate90: '⟳ Xoay 90°',
      edColors: 'Màu sắc',
      edRandom: '🎲 Ngẫu nhiên',
      randomMazeBtn: '🎲 Map ngẫu nhiên',
      toastRandomMaze: (dims, tanks) => `Đã tạo map ngẫu nhiên ${dims} (${tanks} xe tăng)!`,
      toastMirroredLR: (t) => `Đã đối xứng Trái→Phải (${t} xe tăng)!`,
      toastMirroredTB: (t) => `Đã đối xứng Trên→Dưới (${t} xe tăng)!`,
      toastRotated90: 'Đã xoay 90° theo chiều kim đồng hồ!',
      errEmptyTransform: 'Hãy thêm ít nhất 1 ô trước khi dùng công cụ.',
      errRotateTooBig: (w, h) => `Không thể xoay: ${w}×${h} vượt quá giới hạn 16×10 của game.`,
      edLibraryBtn: 'Thư viện',
      autoGroupsBtn: '⚡ Nhóm tự động',
      autoBadge: 'TỰ ĐỘNG',
      autoGrp2p: 'Map 2P',
      autoGrp4p: 'Map 4P',
      autoGrp6p: 'Map 6P',
      autoGrp8p: 'Map 8P',
      autoGrpFav: '★ Yêu thích',
      toastAutoGroupsReady: (created, synced) =>
        created
          ? `Đã tạo ${created} nhóm tự động & đồng bộ tổng ${synced} nhóm!`
          : `Đã đồng bộ cả ${synced} nhóm tự động!`,
      toastMirroredDoubledLR: (dims, t) => `Đã đối xứng Trái→Phải thành ${dims} (${t} xe tăng)!`,
      toastMirroredDoubledTB: (dims, t) => `Đã đối xứng Trên→Dưới thành ${dims} (${t} xe tăng)!`,
      rotTankAny: 'Số tăng: Mọi',
      rotTank2to4: '2–4 Tăng',
      rotTank4plus: '4+ Tăng',
      rotTank6plus: '6+ Tăng',
      rotPoolReady: (n) => `${n} sẵn sàng`,
      rotNoTankMatch: 'Không có map nào khớp bộ lọc số xe tăng.',
      dropzoneTitle: 'Kéo thả file .JSON / .TXT vào đây',
      dropzoneSub: 'Hỗ trợ nhiều file, gói sao lưu, hoặc nhiều dòng mã TTMAZE1:...',
      bulkSummary: (n, sk) =>
        sk ? `Nhập hàng loạt: ${n} sẵn sàng • bỏ qua ${sk}` : `Nhập hàng loạt: ${n} map sẵn sàng`,
      bulkSaveLib: 'Lưu tất cả vào Thư viện',
      bulkSaveLibAndGroup: 'Lưu vào Thư viện + Nhóm mới',
      bulkGroupPlaceholder: 'Tên nhóm mới',
      bulkDefaultGroupName: (n) => `Bộ nhập (${n})`,
      bulkImportBtn: (n) => `Nhập tất cả (${n})`,
      toastBulkImported: (added, total, grpName) =>
        grpName
          ? `Đã nhập ${added} map mới (tổng ${total}) vào nhóm "${grpName}"!`
          : `Đã nhập ${added} map mới (kiểm tra ${total})!`,
      promptCopy: 'Sao chép mã chia sẻ:',
    },
    ru: {
      langBtn: 'RU',
      langTooltip: 'Выбрать язык (EN / 中文 / Tiếng Việt / Русский)',
      themeDark: 'Тёмная',
      themeLight: 'Светлая',
      themeTooltip: 'Переключить тёмную / светлую тему',
      barExport: 'Экспорт',
      barImport: 'Импорт',
      barLibrary: (n) => `Библиотека (${n})`,
      barGroups: (n) => `Группы (${n})`,
      title: 'Редактор карт — Импорт / Экспорт',
      refresh: 'Обновить',
      tabGame: 'Карты в игре',
      tabLibrary: 'Библиотека',
      tabGroups: 'Группы карт',
      tabImport: 'Импорт карты',
      noGameMazes: 'Карты в игре ещё не загружены. Нажмите «Обновить» или загрузите группу карт.',
      currentGameMazes: (n, max) =>
        max ? `В игре: ${n} / ${max}` : `Карт в игре: ${n}`,
      backupAll: 'Сохранить все',
      saveAsGroup: 'В группу',
      clearAllBtn: 'Очистить все',
      confirmClearAll: 'Удалить все текущие карты в игре? Перед этим они сохранятся в Библиотеку.',
      unnamed: '(Без названия)',
      sizeMeta: (dims, tanks, crates) =>
        `Размер: ${dims} • Танки: ${tanks} • Ящики: ${crates}`,
      copyCode: 'Копировать код',
      downloadJson: 'Скачать .JSON',
      saveToLib: 'В библиотеку',
      replaceInGame: 'Слот:',
      slotChip: (num, name) => `#${num} ${name}`,
      slotFreeChip: '+ Новый слот',
      slotOption: (num, name, id) => `Слот ${num}: ${name} (#${id})`,
      addAsNew: '+ Добавить как новую карту (свободный слот)',
      exportAll: 'Экспорт всех',
      restoreFile: 'Из файла',
      searchPlaceholder: 'Поиск по библиотеке...',
      sortRecent: 'Сначала новые',
      sortName: 'По имени (А–Я)',
      allGroupsOpt: 'Все группы',
      noSearchMatches: 'Нет карт, подходящих под поиск или фильтр.',
      libEmpty: 'Библиотека пуста. Сохраните карты из «Карты в игре» или добавьте через «Импорт карты».',
      useInGame: 'В игру',
      loadingBtn: 'Загрузка...',
      loadedBtn: 'Загружено ✓',
      renameBtn: 'Переименовать',
      renamePrompt: 'Новое название карты:',
      errEmptyMazeName: 'Введите название карты.',
      toastRenamed: (name) => `Переименовано в «${name}»!`,
      editLibBanner: (name) => `Редактирование из Библиотеки: «${name}» — Сохранить обновит Библиотеку`,
      newMazeBtn: '+ Новая карта',
      newLibBanner: 'Создание новой карты для Библиотеки — Сохранить добавит в Библиотеку',
      toastLibCreated: (name) => `«${name}» добавлена в Библиотеку!`,
      toastLibEdited: (name) => `Изменения в «${name}» сохранены в Библиотеку!`,
      errEmptyMazeEdit: 'На карте нет тайлов. Добавьте хотя бы один тайл перед сохранением.',
      errEditorUnavailable: 'Редактор карт не готов. Переоткройте редактор карт.',
      confirmDeleteMaze: (name) => `Удалить «${name}» из Библиотеки? Карта также пропадёт из групп.`,
      confirmDeleteGroup: (name) => `Удалить группу «${name}»? Карты останутся в Библиотеке.`,
      jsonShort: '.JSON',
      delete: 'Удалить',
      newGroupBtn: '+ Новая группа',
      saveCurrentGroupBtn: 'Сохранить текущие',
      clearInGameBtn: 'Очистить игру',
      groupsEmpty: 'Групп карт пока нет. Создайте наборы вроде «Карты 2P», «Карты 8P» или «Пустая», чтобы менять все слоты в 1 клик!',
      groupMapsCount: (n) => (n === 0 ? 'Пусто (0 карт)' : `Карт: ${n}`),
      groupMoreBadge: (n) => `ещё +${n}`,
      loadGroupBtn: 'Загрузить группу',
      editBtn: 'Изменить',
      createGroupTitle: 'Создать группу карт',
      editGroupTitle: 'Изменить группу карт',
      groupNamePlaceholder: 'Название группы (напр. Карты 2P, Карты 8P, Пустая)',
      groupSelectedCount: (n, max) => `Выбрано: ${n} (слотов: ${max})`,
      groupEmptyHint: 'Добавьте сколько угодно карт (или 0 для пустой группы). При загрузке можно выбрать нужные или случайные.',
      openGroupBtn: 'Открыть / Выбрать',
      openShortBtn: 'Открыть',
      randomGroupBtn: (n) => `Случайные ${n}`,
      firstGroupBtn: (n) => `Первые ${n}`,
      backGroupsBtn: '← Назад',
      loadSelectedBtn: (n) => `Загрузить выбранные (${n})`,
      clearSelBtn: 'Сбросить',
      useShortBtn: 'В игру',
      pickHint: (max) => `Нажмите на карты, чтобы выбрать до ${max} для пакетной загрузки, или «В игру» для одной:`,
      toastRandomLoaded: (name, count) => `Загружено случайных карт из «${name}»: ${count}!`,
      toastSelectedLoaded: (name, count) => `Загружено выбранных карт из «${name}»: ${count}!`,
      groupNoLibMaps: 'В Библиотеке пока нет карт. Вы всё равно можете сохранить пустую группу (0 карт).',
      saveGroupBtn: 'Сохранить группу',
      cancelBtn: 'Отмена',
      groupLimitWarn: (max) => `Достигнут лимит: аккаунт поддерживает до ${max} карт в игре.`,
      rotTitle: 'Автосмена по раундам',
      rotBadgeOn: 'ВКЛ',
      rotBadgeOff: 'ВЫКЛ',
      rotPoolLabel: 'Пул:',
      rotAllGroups: 'Все группы',
      rotAllLibrary: 'Вся библиотека',
      rotNoMatchingGroups: 'Нет подходящих групп',
      rotShuffleBtn: 'Сменить 1 сейчас',
      rotEnableBtn: 'Включить автосмену',
      rotDisableBtn: 'Остановить автосмену',
      rotRestoreBtn: 'Вернуть исходные слоты',
      rotStatusOff: 'Заменяет 1 сыгранную карту (#1–#max) на случайную после каждого раунда.',
      rotStatusWaiting: 'Ожидание раунда на одной из ваших карт...',
      rotStatusUpdating: (g) => `Обновление слотов из «${g}»...`,
      rotStatusLoaded: 'Заменена 1 случайная карта.',
      rotStatusStopped: (msg) => `Остановлено: ${msg}`,
      rotStatusRestored: 'Исходные слоты восстановлены.',
      rotLastLoaded: (g, names) => (g ? `Последнее (${g}): ${names}` : `Последнее: ${names}`),
      rotNeed3Mazes: 'Выберите пул минимум с 1 картой из Библиотеки.',
      rotNeed3Slots: 'Не удалось подтвердить наличие слотов карт на этом аккаунте.',
      rotPlayerChanged: 'Аккаунт изменился — автосмена остановлена.',
      rotNoBackup: 'Резервная копия исходных слотов для этого аккаунта не найдена.',
      rotConfirmRestore: (n, dt) => `Восстановить исходные слоты (${n}) из копии от ${dt}? Текущие карты в игре будут заменены.`,
      rotEnabledToast: 'Автосмена включена! Исходные слоты сохранены локально.',
      rotDisabledToast: 'Автосмена остановлена.',
      rotRandomDoneToast: '1 слот заменён случайной картой из Библиотеки!',
      rotRestoredToast: 'Исходные слоты в игре восстановлены!',
      progressBackup: 'Резервное копирование...',
      progressLoading: (i, total) => `Загрузка ${i}/${total}...`,
      progressClearing: (i, total) => `Очистка ${i}/${total}...`,
      chooseFile: 'Выбрать файл .JSON',
      pasteHint: 'Или вставьте код TTMAZE1:... / JSON ниже',
      placeholder: 'Вставьте код TTMAZE1:... или JSON сюда...',
      namePlaceholder: 'Название карты',
      replaceOption: (num, name, id) => `Заменить слот ${num}: ${name} (#${id})`,
      saveLibOnly: 'Только сохранить в Библиотеку',
      readyPreview: (w, h, tanks, crates) =>
        `Готово к импорту!
Размер: ${w}×${h} • Танки: ${tanks} • Ящики: ${crates}`,
      importBtn: 'Импортировать карту',
      madeByPrefix: 'Автор: ',
      errEmptyInput: 'Вставьте код карты или JSON.',
      errInvalidData: 'Корректные данные карты TankTrouble не найдены.',
      errInvalidGrid: 'Некорректная сетка карты.',
      errNoPlayerId: 'ID игрока не определён. Переоткройте редактор карт.',
      errServer: 'Ошибка сервера',
      errGroupName: 'Введите название группы.',
      toastRefreshed: (n) => `Обновлено карт: ${n}!`,
      toastRefreshFail: (m) => `Ошибка обновления: ${m}`,
      toastCopied: (name) => (name ? `Код карты «${name}» скопирован!` : 'Код карты скопирован!'),
      toastJsonDown: 'Файл JSON скачан!',
      toastSavedLib: (name) => `«${name}» сохранена в Библиотеку!`,
      toastAlreadyLib: (name) => `«${name}» уже есть в Библиотеке.`,
      toastBackupAll: (n) => (n ? `Сохранено новых карт в Библиотеку: ${n}!` : 'Все текущие карты уже есть в Библиотеке.'),
      toastLibExported: 'Резервная копия Библиотеки и Групп скачана!',
      toastNoMazeInFile: 'В этом файле не найдено карт или групп.',
      toastRestored: (m, g) =>
        g ? `Восстановлено карт: ${m}, групп: ${g}!` : `Добавлено карт в Библиотеку: ${m}!`,
      toastRestoreFail: (m) => `Ошибка восстановления: ${m}`,
      toastLoadedSlot: (name, slotNum, nextLabel) =>
        nextLabel
          ? `«${name}» загружена в слот ${slotNum}! Далее: ${nextLabel}`
          : `«${name}» загружена в слот ${slotNum}!`,
      toastAddedNew: (name, nextLabel) =>
        nextLabel
          ? `«${name}» добавлена как новая карта! Далее: ${nextLabel}`
          : `«${name}» добавлена как новая карта!`,
      toastImportedInstant: (name) => `«${name}» импортирована в редактор карт!`,
      toastImportedReopen: (name) => `«${name}» импортирована! Переоткройте редактор, чтобы увидеть её.`,
      toastFailed: (m) => `Ошибка: ${m}`,
      toastImportFail: (m) => `Ошибка импорта: ${m}`,
      toastDeleted: 'Удалено из Библиотеки.',
      toastGroupSaved: (name) => `Группа «${name}» сохранена!`,
      toastGroupDeleted: 'Группа карт удалена.',
      toastGroupLoaded: (name, count) =>
        count === 0
          ? `Группа «${name}» загружена — все карты в игре очищены (сохранены в Библиотеку)!`
          : `Группа «${name}» загружена (карт: ${count})!`,
      toastGroupPartialLimit: (name, count) =>
        `Загружены первые ${count} карт из «${name}» (достигнут лимит слотов аккаунта).`,
      toastClearedAll: 'Все карты в игре очищены (сохранены в Библиотеку)!',
      toastCurrentSavedGroup: (name, n) => `Текущие карты (${n}) сохранены как группа «${name}»!`,
      toastNoGameToSave: 'Нет карт в игре для сохранения в группу.',
      favOnlyOpt: (n) => `★ Избранные (${n})`,
      favTooltipAdd: 'В избранное',
      favTooltipRemove: 'Убрать из избранного',
      duplicateBtn: 'Дублировать',
      toastDuplicated: (name) => `Создана копия «${name}»!`,
      pngShort: 'PNG',
      toastPngDown: 'Изображение PNG скачано!',
      toastPngFail: (m) => `Ошибка экспорта PNG: ${m}`,
      colorsBtn: 'Цвета',
      colorsTitle: 'Смена цветов карты',
      colorFloorLabel: 'Цвет пола',
      colorWallLabel: 'Цвет стен',
      colorKeep: 'Оставить',
      colorShuffleBtn: 'Перемешать цвета',
      colorRandomBtn: 'Случайный цвет',
      colorSwapFWBtn: 'Пол ↔ Стены',
      colorResetBtn: 'Сброс',
      colorApplyBtn: 'Применить',
      toastColorsUpdated: (name) => `Цвета для «${name}» обновлены!`,
      toastColorsApplied: 'Цвета применены в редакторе!',
      edMirrorLR: '⇆ Зеркало Л→П',
      edMirrorTB: '⇅ Зеркало В→Н',
      edRotate90: '⟳ Поворот 90°',
      edColors: 'Цвета',
      edRandom: '🎲 Случайная',
      randomMazeBtn: '🎲 Случайная карта',
      toastRandomMaze: (dims, tanks) => `Сгенерирована случайная карта ${dims} (танков: ${tanks})!`,
      toastMirroredLR: (t) => `Отражено слева направо (танков: ${t})!`,
      toastMirroredTB: (t) => `Отражено сверху вниз (танков: ${t})!`,
      toastRotated90: 'Повёрнуто на 90° по часовой!',
      errEmptyTransform: 'Добавьте хотя бы один тайл перед преобразованием.',
      errRotateTooBig: (w, h) => `Нельзя повернуть: ${w}×${h} превышает лимит 16×10.`,
      edLibraryBtn: 'Библиотека',
      autoGroupsBtn: '⚡ Автогруппы',
      autoBadge: 'АВТО',
      autoGrp2p: 'Карты 2P',
      autoGrp4p: 'Карты 4P',
      autoGrp6p: 'Карты 6P',
      autoGrp8p: 'Карты 8P',
      autoGrpFav: '★ Избранные',
      toastAutoGroupsReady: (created, synced) =>
        created
          ? `Создано автогрупп: ${created} (всего синхронизировано: ${synced})!`
          : `Все автогруппы синхронизированы (${synced})!`,
      toastMirroredDoubledLR: (dims, t) => `Отражено Л→П до ${dims} (танков: ${t})!`,
      toastMirroredDoubledTB: (dims, t) => `Отражено В→Н до ${dims} (танков: ${t})!`,
      rotTankAny: 'Танки: все',
      rotTank2to4: '2–4 танка',
      rotTank4plus: '4+ танка',
      rotTank6plus: '6+ танков',
      rotPoolReady: (n) => `готово: ${n}`,
      rotNoTankMatch: 'Нет карт под выбранный фильтр по танкам.',
      dropzoneTitle: 'Перетащите файлы .JSON / .TXT сюда',
      dropzoneSub: 'Поддерживаются несколько файлов, пакеты или коды TTMAZE1:... построчно',
      bulkSummary: (n, sk) =>
        sk ? `Массовый импорт: ${n} готово • пропущено ${sk}` : `Массовый импорт: готово карт: ${n}`,
      bulkSaveLib: 'Сохранить все в Библиотеку',
      bulkSaveLibAndGroup: 'В Библиотеку + новая группа',
      bulkGroupPlaceholder: 'Название новой группы',
      bulkDefaultGroupName: (n) => `Импорт (${n})`,
      bulkImportBtn: (n) => `Импортировать все (${n})`,
      toastBulkImported: (added, total, grpName) =>
        grpName
          ? `Импортировано новых: ${added} (всего ${total}) в группу «${grpName}»!`
          : `Импортировано новых карт: ${added} (проверено ${total})!`,
      promptCopy: 'Скопируйте код карты:',
    },
  };

  function getSavedLang() {
    try {
      const v = localStorage.getItem(LANG_KEY);
      return LANG_ORDER.includes(v) ? v : 'en';
    } catch (_) {
      return 'en';
    }
  }

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch (_) {
      return 'light';
    }
  }

  const VALID_TANK_FILTERS = ['any', '2-4', '4+', '6+'];

  function loadRotationSettings() {
    try {
      const parsed = JSON.parse(localStorage.getItem(ROTATION_SETTINGS_KEY) || '{}');
      return {
        groupIds: Array.isArray(parsed.groupIds) ? parsed.groupIds : [],
        tankFilter: VALID_TANK_FILTERS.includes(parsed.tankFilter) ? parsed.tankFilter : 'any',
      };
    } catch (_) {
      return { groupIds: [], tankFilter: 'any' };
    }
  }

  function saveRotationSettings() {
    try {
      localStorage.setItem(ROTATION_SETTINGS_KEY, JSON.stringify(rotationSettings));
    } catch (_) {}
  }

  const state = {
    lang: getSavedLang(),
    theme: getSavedTheme(),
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
    librarySearch: '',
    librarySort: 'recent',
    libraryGroup: '',
    libraryEditSession: null,
    editorOpen: false,
    activeEditorMazeMeta: null,
    pendingBulkImport: null,
    isBusy: false,
  };

  const rotationSettings = loadRotationSettings();
  const rotation = {
    enabled: false,
    playerId: null,
    statusKey: 'rotStatusOff',
    statusArg: null,
    lastLoaded: [],
    lastGroup: '',
    lastCountdownAt: 0,
    usedMazeIds: new Set(),
    lastRoundMazeId: null,
    currentRoundMazeId: null,
    pendingTimer: null,
  };

  // Passive read-only WebSocket listener — active only while Auto-Rotate is enabled
  const nativeWebSocket = window.WebSocket;
  if (nativeWebSocket) {
    window.WebSocket = new Proxy(nativeWebSocket, {
      construct(target, args, newTarget) {
        const socket = Reflect.construct(target, args, newTarget);
        socket.addEventListener('message', (event) => {
          if (typeof event.data !== 'string' || event.data.length > 1000) return;
          const raw = event.data;
          if (!raw.startsWith('{') || !raw.includes('"_typeId"')) return;
          try {
            const packet = JSON.parse(raw);
            if (!packet || typeof packet !== 'object') return;
            if (packet._typeId === 15 || packet._typeId === 29) {
              rotation.currentRoundMazeId = null;
            } else if (rotation.enabled && packet._typeId === 25 && packet.value === 3) {
              if (rotation.usedMazeIds.size || rotation.lastRoundMazeId != null) {
                onRotationCountdown();
              }
            }
          } catch (_) {}
        });
        return socket;
      },
    });
  }

  function sleep(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function t(key, ...args) {
    const dict = I18N[state.lang] || I18N.en;
    const val = dict[key] !== undefined ? dict[key] : I18N.en[key];
    return typeof val === 'function' ? val(...args) : val;
  }

  function applyTheme() {
    document.documentElement.dataset.ttMazeTheme = state.theme;
    const isDark = state.theme === 'dark';
    const icon = isDark ? '☀' : '☾';
    const label = isDark ? t('themeLight') : t('themeDark');
    if (barThemeBtn) {
      barThemeBtn.textContent = icon;
      barThemeBtn.title = t('themeTooltip');
    }
    if (modalThemeBtn) {
      modalThemeBtn.textContent = `${icon} ${label}`;
      modalThemeBtn.title = t('themeTooltip');
    }
  }

  function toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, state.theme); } catch (_) {}
    applyTheme();
  }

  function setLang(code) {
    if (!LANG_ORDER.includes(code)) return;
    closeLangMenu();
    if (code === state.lang) return;
    state.lang = code;
    try { localStorage.setItem(LANG_KEY, state.lang); } catch (_) {}
    updateStaticLabels();
    applyTheme();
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
    const ov = getMazeCreatorOverlay();
    if (ov && typeof ov.maxCount === 'number' && ov.maxCount > 0) {
      state.slotLimit = ov.maxCount;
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

  // --- Hook window.fetch (safely bound to window) ---
  const PLAYER_ID_METHODS = new Set([
    'tanktrouble.customMaze.getMazes',
    'tanktrouble.customMaze.saveMaze',
    'tanktrouble.customMaze.deleteMaze',
  ]);

  const origFetch = window.fetch.bind(window);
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

    const res = await origFetch(input, init);

    if (reqJson && reqJson.method === 'tanktrouble.customMaze.getMazeVotes') {
      const playedId = Array.isArray(reqJson.params) ? Number(reqJson.params[0]) : NaN;
      if (Number.isFinite(playedId)) {
        onCustomMazePlayed(playedId);
      }
    }

    if (reqJson && reqJson.method === 'tanktrouble.customMaze.getMazes') {
      state.mazeMenuArmed = true;
      state.armedAt = Date.now();
      res.clone().json().then((json) => {
        const data = json?.result?.data;
        if (data && Array.isArray(data.mazes)) {
          applyMazesMeta(data);
          for (const m of data.mazes) {
            if (m && (m.lastUsed || m.active || m.played) && m.mazeId != null) {
              rotation.usedMazeIds.add(Number(m.mazeId));
            }
          }
          updateStaticLabels();
          if (state.modalOpen && !state.isBusy) renderBody();
        }
        setTimeout(() => { syncVisibility(); detectSlotLimit(); }, 120);
        setTimeout(() => { syncVisibility(); detectSlotLimit(); }, 400);
      }).catch(() => {});
    }

    return res;
  };

  // --- Official TankTrouble Sprite Loader (Zero-404 Passive Capture, domain-locked) ---
  const spriteBank = {
    tank: null,
    crate: null,
    floors: [null, null],
  };

  function captureSprite(url, existingImg) {
    if (typeof url !== 'string' || !url) return;
    try {
      const host = new URL(url, location.href).hostname.toLowerCase();
      if (host !== 'tanktrouble.com' && !host.endsWith('.tanktrouble.com')) return;
    } catch (_) { return; }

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
        get() { return imgSrcDesc.get.call(this); },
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
        if (/tankSpawn|crateSpawn|floor0-[01]/i.test(name)) captureSprite(name);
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
      el.closest('#tt-lang-menu') ||
      el.closest('#tt-dialog-backdrop') ||
      el.closest('#tt-edit-banner') ||
      el.closest('#tt-editor-tools') ||
      el.closest('#tt-color-backdrop') ||
      el.closest('#tt-maze-toast') ||
      el.closest('#chat') ||
      el.closest('.chat') ||
      el.closest('[class*="chat"]')
    );
  }

  function findMazeOverlayElement() {
    const mc = document.querySelector('.mazeCreator');
    if (mc && !isInsideIgnoredArea(mc) && isNodeVisible(mc)) return mc;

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
    if (open) {
      const ov = getMazeCreatorOverlay();
      if (ov) ensureOverlayEditHooks(ov);
    }
    if (open !== state.barVisible) {
      state.barVisible = open;
      barEl.style.display = open ? 'flex' : 'none';
      updateStaticLabels();
      if (open) {
        ensureSpritesLoaded();
        setTimeout(detectSlotLimit, 300);
      }
      if (!open) {
        state.editorOpen = false;
        state.activeEditorMazeMeta = null;
        closeLangMenu();
        closeActiveDialog();
        closeColorDialog();
        clearLibraryEditSession();
        if (state.modalOpen) closeModal();
      }
    }
    if (state.editorOpen && (!open || (getMazeCreatorOverlay() && !getMazeCreatorOverlay().showing))) {
      state.editorOpen = false;
      state.activeEditorMazeMeta = null;
    }
    updateEditorToolbar();
  }

  function getMazeCreatorOverlay() {
    if (mazeCreatorOverlay && typeof mazeCreatorOverlay._loadMazes === 'function') {
      return mazeCreatorOverlay;
    }
    try {
      const candidate = window.__TT__?.tankTrouble?.MazeCreatorOverlay;
      if (candidate && typeof candidate._loadMazes === 'function') {
        mazeCreatorOverlay = candidate;
        return mazeCreatorOverlay;
      }
    } catch (_) {}
    return null;
  }

  function refreshMazeCreatorInPlace() {
    try {
      const overlay = getMazeCreatorOverlay();
      if (overlay && typeof overlay._loadMazes === 'function' && overlay.showing) {
        overlay._loadMazes();
        return true;
      }
    } catch (_) {}
    return false;
  }

  function hasAnyMazeTile(data) {
    const tiles = data?.tiles;
    if (!Array.isArray(tiles)) return false;
    for (let x = 0; x < tiles.length; x++) {
      const col = tiles[x];
      if (!Array.isArray(col)) continue;
      for (let y = 0; y < col.length; y++) {
        if (col[y]?.[0] === 1) return true;
      }
    }
    return false;
  }

  function hideEditBanner() {
    if (editBannerTimer) {
      clearTimeout(editBannerTimer);
      editBannerTimer = null;
    }
    if (!editBannerEl) return;
    editBannerEl.style.opacity = '0';
    editBannerEl.style.display = 'none';
  }

  function showEditBannerOnce() {
    if (!editBannerEl) return;
    const sess = state.libraryEditSession;
    if (!sess) {
      hideEditBanner();
      return;
    }
    if (editBannerTimer) {
      clearTimeout(editBannerTimer);
      editBannerTimer = null;
    }
    editBannerEl.textContent = sess.mode === 'create'
      ? t('newLibBanner')
      : t('editLibBanner', sess.name || t('unnamed'));
    editBannerEl.style.display = 'block';
    requestAnimationFrame(() => {
      if (editBannerEl && state.libraryEditSession) {
        editBannerEl.style.opacity = '1';
      }
    });
    editBannerTimer = setTimeout(() => {
      editBannerTimer = null;
      if (!editBannerEl) return;
      editBannerEl.style.opacity = '0';
      editBannerTimer = setTimeout(() => {
        editBannerTimer = null;
        if (editBannerEl) editBannerEl.style.display = 'none';
      }, 260);
    }, 3200);
  }

  function updateEditBanner() {
    if (!state.libraryEditSession) hideEditBanner();
  }

  function clearLibraryEditSession() {
    hideEditBanner();
    if (!state.libraryEditSession) return;
    state.libraryEditSession = null;
  }

  function getSafeCell(arr, x, y, fallback) {
    return (Array.isArray(arr) && Array.isArray(arr[x]) && arr[x][y] !== undefined) ? arr[x][y] : fallback;
  }

  function isValidColourId(v) {
    return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= TT_COLOURS.length;
  }

  function getSafeColChannel(colours, x, y, ch) {
    const c = getSafeCell(colours, x, y, null);
    return (Array.isArray(c) && isValidColourId(c[ch])) ? c[ch] : 0;
  }

  function getFloorColId(colours, x, y) {
    return getSafeColChannel(colours, x, y, 0) || 1;
  }

  function getHWallColId(colours, x, y) {
    return (
      getSafeColChannel(colours, x, y, 1) ||
      getSafeColChannel(colours, x, y, 0) ||
      getSafeColChannel(colours, x, y - 1, 0) ||
      1
    );
  }

  function getVWallColId(colours, x, y) {
    return (
      getSafeColChannel(colours, x, y, 2) ||
      getSafeColChannel(colours, x, y, 0) ||
      getSafeColChannel(colours, x - 1, y, 0) ||
      1
    );
  }

  function makeEmptyGrid3(cols, rows, fill = 0) {
    return Array.from({ length: cols }, () => Array.from({ length: rows }, () => [fill, fill, fill]));
  }

  function makeEmptyGrid1(cols, rows, fill = 0) {
    return Array.from({ length: cols }, () => Array.from({ length: rows }, () => fill));
  }

  // TankTrouble colours grid is (cols + 1) x (rows + 1) so right (x=cols) & bottom (y=rows) outer walls have valid 1..20 IDs
  function normalizeMazeData(data) {
    const tiles = data?.tiles;
    if (!Array.isArray(tiles) || !tiles.length || !Array.isArray(tiles[0])) {
      throw new Error(t('errInvalidGrid'));
    }
    const cols = tiles.length;
    const rows = tiles[0].length;
    const colours = data.colours || [];
    const fimgs = data.floorImages || [];
    const nTiles = makeEmptyGrid3(cols, rows, 0);
    const nCols = makeEmptyGrid3(cols + 1, rows + 1, 1);
    const nFimgs = makeEmptyGrid1(cols, rows, 0);

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const p = isTilePresent(tiles, x, y) ? 1 : 0;
        const tW = (p && isTilePresent(tiles, x, y - 1) && tiles[x]?.[y]?.[1] === 1) ? 1 : 0;
        const lW = (p && isTilePresent(tiles, x - 1, y) && tiles[x]?.[y]?.[2] === 1) ? 1 : 0;
        nTiles[x][y] = [p, tW, lW];
        nFimgs[x][y] = p ? (getSafeCell(fimgs, x, y, 0) ? 1 : 0) : 0;
        nCols[x][y][0] = p ? getFloorColId(colours, x, y) : 1;
      }
    }

    for (let x = 0; x <= cols; x++) {
      for (let y = 0; y <= rows; y++) {
        if (x < cols && hasTopWall(nTiles, x, y)) {
          nCols[x][y][1] = getHWallColId(colours, x, y);
        }
        if (y < rows && hasLeftWall(nTiles, x, y)) {
          nCols[x][y][2] = getVWallColId(colours, x, y);
        }
      }
    }

    const cleanSpawns = (spawns) => (Array.isArray(spawns) ? spawns : [])
      .filter((s) => typeof s?.x === 'number' && typeof s?.y === 'number' && isTilePresent(nTiles, s.x, s.y))
      .map((s) => ({ x: s.x, y: s.y }));

    return {
      tiles: nTiles,
      colours: nCols,
      floorImages: nFimgs,
      tankSpawns: cleanSpawns(data.tankSpawns),
      crateSpawns: cleanSpawns(data.crateSpawns),
    };
  }

  function trimMazeData(data) {
    const norm = normalizeMazeData(data);
    const tiles = norm.tiles;
    const cols = tiles.length;
    const rows = tiles[0].length;
    let minX = cols, maxX = -1, minY = rows, maxY = -1;
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        if (tiles[x][y][0] === 1) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX) return norm;
    if (minX === 0 && minY === 0 && maxX === cols - 1 && maxY === rows - 1) return norm;

    const nw = maxX - minX + 1;
    const nh = maxY - minY + 1;
    const nTiles = makeEmptyGrid3(nw, nh, 0);
    const nFimgs = makeEmptyGrid1(nw, nh, 0);
    const nCols = makeEmptyGrid3(nw + 1, nh + 1, 1);

    for (let x = 0; x < nw; x++) {
      for (let y = 0; y < nh; y++) {
        nTiles[x][y] = [...tiles[minX + x][minY + y]];
        nFimgs[x][y] = norm.floorImages[minX + x][minY + y];
        nCols[x][y][0] = norm.colours[minX + x][minY + y][0];
      }
    }
    for (let x = 0; x <= nw; x++) {
      for (let y = 0; y <= nh; y++) {
        nCols[x][y][1] = norm.colours[minX + x][minY + y][1];
        nCols[x][y][2] = norm.colours[minX + x][minY + y][2];
      }
    }

    const shift = (sp) => sp
      .map((s) => ({ x: s.x - minX, y: s.y - minY }))
      .filter((s) => s.x >= 0 && s.x < nw && s.y >= 0 && s.y < nh && isTilePresent(nTiles, s.x, s.y));

    return {
      tiles: nTiles,
      colours: nCols,
      floorImages: nFimgs,
      tankSpawns: shift(norm.tankSpawns),
      crateSpawns: shift(norm.crateSpawns),
    };
  }

  // Smart Mirror L->R: doubles & mirrors drawn box when 2*w <= 16 (opening center seam), else mirrors in-place
  function mirrorMazeHorizontal(data) {
    const src = trimMazeData(data);
    const w = src.tiles.length;
    const h = src.tiles[0].length;
    const shouldDouble = w * 2 <= MAX_MAZE_WIDTH;

    if (shouldDouble) {
      const W = w * 2;
      const H = h;
      const nTiles = makeEmptyGrid3(W, H, 0);
      const nCols = makeEmptyGrid3(W + 1, H + 1, 1);
      const nFimgs = makeEmptyGrid1(W, H, 0);

      for (let x = 0; x < w; x++) {
        const tx = W - 1 - x;
        for (let y = 0; y < H; y++) {
          const p = src.tiles[x][y][0];
          nTiles[x][y][0] = p;
          nTiles[tx][y][0] = p;
          nFimgs[x][y] = src.floorImages[x][y];
          nFimgs[tx][y] = src.floorImages[x][y];
          const fc = src.colours[x][y][0];
          nCols[x][y][0] = fc;
          nCols[tx][y][0] = fc;
        }
      }

      for (let x = 0; x < w; x++) {
        const tx = W - 1 - x;
        for (let y = 0; y <= H; y++) {
          const wt = hasTopWall(src.tiles, x, y);
          const hc = src.colours[x][y][1];
          if (y < H && nTiles[x][y][0] && isTilePresent(nTiles, x, y - 1)) {
            nTiles[x][y][1] = wt ? 1 : 0;
            nTiles[tx][y][1] = wt ? 1 : 0;
          }
          if (wt) {
            nCols[x][y][1] = hc;
            nCols[tx][y][1] = hc;
          }
        }
      }

      for (let x = 0; x < w; x++) {
        const mx = W - x;
        for (let y = 0; y < H; y++) {
          const wl = hasLeftWall(src.tiles, x, y);
          const vc = src.colours[x][y][2];
          if (nTiles[x][y][0] && isTilePresent(nTiles, x - 1, y)) {
            nTiles[x][y][2] = wl ? 1 : 0;
          }
          if (mx < W && nTiles[mx][y][0] && isTilePresent(nTiles, mx - 1, y)) {
            nTiles[mx][y][2] = wl ? 1 : 0;
          }
          if (wl) {
            nCols[x][y][2] = vc;
            nCols[mx][y][2] = vc;
          }
        }
      }

      const dupSpawns = (spawns) => {
        const out = [];
        const seen = new Set();
        for (const s of spawns) {
          for (const nx of [s.x, W - 1 - s.x]) {
            const k = `${nx},${s.y}`;
            if (isTilePresent(nTiles, nx, s.y) && !seen.has(k)) {
              seen.add(k);
              out.push({ x: nx, y: s.y });
            }
          }
        }
        return out;
      };

      const res = {
        tiles: nTiles,
        colours: nCols,
        floorImages: nFimgs,
        tankSpawns: dupSpawns(src.tankSpawns),
        crateSpawns: dupSpawns(src.crateSpawns),
      };
      res.__doubled = true;
      return res;
    }

    // In-place Left->Right mirror when doubling would exceed 16 cols
    const cols = w;
    const rows = h;
    const nTiles = makeEmptyGrid3(cols, rows, 0);
    const nCols = makeEmptyGrid3(cols + 1, rows + 1, 1);
    const nFimgs = makeEmptyGrid1(cols, rows, 0);
    const midFloor = Math.floor(cols / 2);
    const midCeil = Math.ceil(cols / 2);

    for (let x = 0; x < midCeil; x++) {
      for (let y = 0; y < rows; y++) {
        const p = src.tiles[x][y][0];
        nTiles[x][y][0] = p;
        nFimgs[x][y] = src.floorImages[x][y];
        nCols[x][y][0] = src.colours[x][y][0];
      }
    }
    for (let x = 0; x < midFloor; x++) {
      const tx = cols - 1 - x;
      for (let y = 0; y < rows; y++) {
        nTiles[tx][y][0] = nTiles[x][y][0];
        nFimgs[tx][y] = nFimgs[x][y];
        nCols[tx][y][0] = nCols[x][y][0];
      }
    }

    for (let x = 0; x < midCeil; x++) {
      for (let y = 0; y <= rows; y++) {
        const wt = hasTopWall(src.tiles, x, y);
        const hc = src.colours[x][y][1];
        if (y < rows && nTiles[x][y][0] && isTilePresent(nTiles, x, y - 1)) nTiles[x][y][1] = wt ? 1 : 0;
        if (wt && (isTilePresent(nTiles, x, y) || isTilePresent(nTiles, x, y - 1))) nCols[x][y][1] = hc;
      }
      for (let y = 0; y < rows; y++) {
        const wl = hasLeftWall(src.tiles, x, y);
        const vc = src.colours[x][y][2];
        if (nTiles[x][y][0] && isTilePresent(nTiles, x - 1, y)) nTiles[x][y][2] = wl ? 1 : 0;
        if (wl && (isTilePresent(nTiles, x, y) || isTilePresent(nTiles, x - 1, y))) nCols[x][y][2] = vc;
      }
    }
    for (let x = 0; x < midFloor; x++) {
      const tx = cols - 1 - x;
      for (let y = 0; y <= rows; y++) {
        const wt = hasTopWall(src.tiles, x, y);
        const hc = src.colours[x][y][1];
        if (y < rows && nTiles[tx][y][0] && isTilePresent(nTiles, tx, y - 1)) nTiles[tx][y][1] = wt ? 1 : 0;
        if (wt && (isTilePresent(nTiles, tx, y) || isTilePresent(nTiles, tx, y - 1))) nCols[tx][y][1] = hc;
      }
      const mx = cols - x;
      for (let y = 0; y < rows; y++) {
        const wl = hasLeftWall(src.tiles, x, y);
        const vc = src.colours[x][y][2];
        if (mx < cols && nTiles[mx][y][0] && isTilePresent(nTiles, mx - 1, y)) nTiles[mx][y][2] = wl ? 1 : 0;
        if (wl && (isTilePresent(nTiles, mx, y) || isTilePresent(nTiles, mx - 1, y))) nCols[mx][y][2] = vc;
      }
    }
    // Center vertical edge on even width
    if (cols % 2 === 0) {
      for (let y = 0; y < rows; y++) {
        const wl = hasLeftWall(src.tiles, midFloor, y);
        const vc = src.colours[midFloor][y][2];
        if (nTiles[midFloor][y][0] && isTilePresent(nTiles, midFloor - 1, y)) nTiles[midFloor][y][2] = wl ? 1 : 0;
        if (wl && (isTilePresent(nTiles, midFloor, y) || isTilePresent(nTiles, midFloor - 1, y))) nCols[midFloor][y][2] = vc;
      }
    }

    const mirrorSpawns = (spawns) => {
      const out = [];
      const seen = new Set();
      for (const sp of spawns) {
        if (sp.x < midCeil && isTilePresent(nTiles, sp.x, sp.y)) {
          const k = `${sp.x},${sp.y}`;
          if (!seen.has(k)) { seen.add(k); out.push({ x: sp.x, y: sp.y }); }
        }
        if (sp.x < midFloor) {
          const mx = cols - 1 - sp.x;
          const mk = `${mx},${sp.y}`;
          if (isTilePresent(nTiles, mx, sp.y) && !seen.has(mk)) { seen.add(mk); out.push({ x: mx, y: sp.y }); }
        }
      }
      return out;
    };

    return {
      tiles: nTiles,
      colours: nCols,
      floorImages: nFimgs,
      tankSpawns: mirrorSpawns(src.tankSpawns),
      crateSpawns: mirrorSpawns(src.crateSpawns),
    };
  }

  // Smart Mirror T->B: doubles & mirrors drawn box when 2*h <= 10 (opening center seam), else mirrors in-place
  function mirrorMazeVertical(data) {
    const src = trimMazeData(data);
    const w = src.tiles.length;
    const h = src.tiles[0].length;
    const shouldDouble = h * 2 <= MAX_MAZE_HEIGHT;

    if (shouldDouble) {
      const W = w;
      const H = h * 2;
      const nTiles = makeEmptyGrid3(W, H, 0);
      const nCols = makeEmptyGrid3(W + 1, H + 1, 1);
      const nFimgs = makeEmptyGrid1(W, H, 0);

      for (let x = 0; x < W; x++) {
        for (let y = 0; y < h; y++) {
          const ty = H - 1 - y;
          const p = src.tiles[x][y][0];
          nTiles[x][y][0] = p;
          nTiles[x][ty][0] = p;
          nFimgs[x][y] = src.floorImages[x][y];
          nFimgs[x][ty] = src.floorImages[x][y];
          const fc = src.colours[x][y][0];
          nCols[x][y][0] = fc;
          nCols[x][ty][0] = fc;
        }
      }

      for (let x = 0; x <= W; x++) {
        for (let y = 0; y < h; y++) {
          const ty = H - 1 - y;
          const wl = hasLeftWall(src.tiles, x, y);
          const vc = src.colours[x][y][2];
          if (x < W && nTiles[x][y][0] && isTilePresent(nTiles, x - 1, y)) {
            nTiles[x][y][2] = wl ? 1 : 0;
            nTiles[x][ty][2] = wl ? 1 : 0;
          }
          if (wl) {
            nCols[x][y][2] = vc;
            nCols[x][ty][2] = vc;
          }
        }
      }

      for (let x = 0; x < W; x++) {
        for (let y = 0; y < h; y++) {
          const my = H - y;
          const wt = hasTopWall(src.tiles, x, y);
          const hc = src.colours[x][y][1];
          if (nTiles[x][y][0] && isTilePresent(nTiles, x, y - 1)) {
            nTiles[x][y][1] = wt ? 1 : 0;
          }
          if (my < H && nTiles[x][my][0] && isTilePresent(nTiles, x, my - 1)) {
            nTiles[x][my][1] = wt ? 1 : 0;
          }
          if (wt) {
            nCols[x][y][1] = hc;
            nCols[x][my][1] = hc;
          }
        }
      }

      const dupSpawns = (spawns) => {
        const out = [];
        const seen = new Set();
        for (const s of spawns) {
          for (const ny of [s.y, H - 1 - s.y]) {
            const k = `${s.x},${ny}`;
            if (isTilePresent(nTiles, s.x, ny) && !seen.has(k)) {
              seen.add(k);
              out.push({ x: s.x, y: ny });
            }
          }
        }
        return out;
      };

      const res = {
        tiles: nTiles,
        colours: nCols,
        floorImages: nFimgs,
        tankSpawns: dupSpawns(src.tankSpawns),
        crateSpawns: dupSpawns(src.crateSpawns),
      };
      res.__doubled = true;
      return res;
    }

    // In-place Top->Bottom mirror when doubling would exceed 10 rows
    const cols = w;
    const rows = h;
    const nTiles = makeEmptyGrid3(cols, rows, 0);
    const nCols = makeEmptyGrid3(cols + 1, rows + 1, 1);
    const nFimgs = makeEmptyGrid1(cols, rows, 0);
    const midFloor = Math.floor(rows / 2);
    const midCeil = Math.ceil(rows / 2);

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < midCeil; y++) {
        const p = src.tiles[x][y][0];
        nTiles[x][y][0] = p;
        nFimgs[x][y] = src.floorImages[x][y];
        nCols[x][y][0] = src.colours[x][y][0];
      }
      for (let y = 0; y < midFloor; y++) {
        const ty = rows - 1 - y;
        nTiles[x][ty][0] = nTiles[x][y][0];
        nFimgs[x][ty] = nFimgs[x][y];
        nCols[x][ty][0] = nCols[x][y][0];
      }
    }

    for (let x = 0; x <= cols; x++) {
      for (let y = 0; y < midCeil; y++) {
        const wl = hasLeftWall(src.tiles, x, y);
        const vc = src.colours[x][y][2];
        if (x < cols && nTiles[x][y][0] && isTilePresent(nTiles, x - 1, y)) nTiles[x][y][2] = wl ? 1 : 0;
        if (wl && (isTilePresent(nTiles, x, y) || isTilePresent(nTiles, x - 1, y))) nCols[x][y][2] = vc;
      }
      for (let y = 0; y < midFloor; y++) {
        const ty = rows - 1 - y;
        const wl = hasLeftWall(src.tiles, x, y);
        const vc = src.colours[x][y][2];
        if (x < cols && nTiles[x][ty][0] && isTilePresent(nTiles, x - 1, ty)) nTiles[x][ty][2] = wl ? 1 : 0;
        if (wl && (isTilePresent(nTiles, x, ty) || isTilePresent(nTiles, x - 1, ty))) nCols[x][ty][2] = vc;
      }
    }
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < midCeil; y++) {
        const wt = hasTopWall(src.tiles, x, y);
        const hc = src.colours[x][y][1];
        if (nTiles[x][y][0] && isTilePresent(nTiles, x, y - 1)) nTiles[x][y][1] = wt ? 1 : 0;
        if (wt && (isTilePresent(nTiles, x, y) || isTilePresent(nTiles, x, y - 1))) nCols[x][y][1] = hc;
      }
      for (let y = 0; y < midFloor; y++) {
        const my = rows - y;
        const wt = hasTopWall(src.tiles, x, y);
        const hc = src.colours[x][y][1];
        if (my < rows && nTiles[x][my][0] && isTilePresent(nTiles, x, my - 1)) nTiles[x][my][1] = wt ? 1 : 0;
        if (wt && (isTilePresent(nTiles, x, my) || isTilePresent(nTiles, x, my - 1))) nCols[x][my][1] = hc;
      }
      if (rows % 2 === 0) {
        const wt = hasTopWall(src.tiles, x, midFloor);
        const hc = src.colours[x][midFloor][1];
        if (nTiles[x][midFloor][0] && isTilePresent(nTiles, x, midFloor - 1)) nTiles[x][midFloor][1] = wt ? 1 : 0;
        if (wt && (isTilePresent(nTiles, x, midFloor) || isTilePresent(nTiles, x, midFloor - 1))) nCols[x][midFloor][1] = hc;
      }
    }

    const mirrorSpawns = (spawns) => {
      const out = [];
      const seen = new Set();
      for (const sp of spawns) {
        if (sp.y < midCeil && isTilePresent(nTiles, sp.x, sp.y)) {
          const k = `${sp.x},${sp.y}`;
          if (!seen.has(k)) { seen.add(k); out.push({ x: sp.x, y: sp.y }); }
        }
        if (sp.y < midFloor) {
          const my = rows - 1 - sp.y;
          const mk = `${sp.x},${my}`;
          if (isTilePresent(nTiles, sp.x, my) && !seen.has(mk)) { seen.add(mk); out.push({ x: sp.x, y: my }); }
        }
      }
      return out;
    };

    return {
      tiles: nTiles,
      colours: nCols,
      floorImages: nFimgs,
      tankSpawns: mirrorSpawns(src.tankSpawns),
      crateSpawns: mirrorSpawns(src.crateSpawns),
    };
  }

  function rotateMaze90CW(data) {
    const src = trimMazeData(data);
    const cols = src.tiles.length;
    const rows = src.tiles[0].length;
    const nColsCount = rows;
    const nRowsCount = cols;

    if (nColsCount > MAX_MAZE_WIDTH || nRowsCount > MAX_MAZE_HEIGHT) {
      throw new Error(t('errRotateTooBig', nColsCount, nRowsCount));
    }

    const nTiles = makeEmptyGrid3(nColsCount, nRowsCount, 0);
    const nCols = makeEmptyGrid3(nColsCount + 1, nRowsCount + 1, 1);
    const nFimgs = makeEmptyGrid1(nColsCount, nRowsCount, 0);

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const nx = rows - 1 - y;
        const ny = x;
        const p = src.tiles[x][y][0];
        nTiles[nx][ny][0] = p;
        nFimgs[nx][ny] = src.floorImages[x][y];
        nCols[nx][ny][0] = src.colours[x][y][0];
      }
    }

    // Vertical wall at (x, y) in src (x: 0..cols, y: 0..rows-1) -> Horizontal wall at (nx = rows-1-y, ny = x) in dst
    for (let x = 0; x <= cols; x++) {
      for (let y = 0; y < rows; y++) {
        const nx = rows - 1 - y;
        const ny = x;
        const w = hasLeftWall(src.tiles, x, y);
        const vc = src.colours[x][y][2];
        if (ny < nRowsCount && nTiles[nx][ny][0] && isTilePresent(nTiles, nx, ny - 1)) {
          nTiles[nx][ny][1] = w ? 1 : 0;
        }
        if (w) nCols[nx][ny][1] = vc;
      }
    }

    // Horizontal wall at (x, y) in src (x: 0..cols-1, y: 0..rows) -> Vertical wall at (nx = rows-y, ny = x) in dst
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y <= rows; y++) {
        const nx = rows - y;
        const ny = x;
        const w = hasTopWall(src.tiles, x, y);
        const hc = src.colours[x][y][1];
        if (nx < nColsCount && nTiles[nx][ny][0] && isTilePresent(nTiles, nx - 1, ny)) {
          nTiles[nx][ny][2] = w ? 1 : 0;
        }
        if (w) nCols[nx][ny][2] = hc;
      }
    }

    const rotSpawns = (spawns) => spawns
      .map((s) => ({ x: rows - 1 - s.y, y: s.x }))
      .filter((s) => isTilePresent(nTiles, s.x, s.y));

    return {
      tiles: nTiles,
      colours: nCols,
      floorImages: nFimgs,
      tankSpawns: rotSpawns(src.tankSpawns),
      crateSpawns: rotSpawns(src.crateSpawns),
    };
  }

  function findDominantColour(freqMap, fallback) {
    let bestId = fallback;
    let bestCount = -1;
    for (const [id, cnt] of freqMap.entries()) {
      if (cnt > bestCount) { bestCount = cnt; bestId = id; }
    }
    return bestId;
  }

  function recolorMaze(data, { floorId = null, wallId = null, swapFloorWall = false, shufflePalette = false } = {}) {
    const out = normalizeMazeData(data);
    const cols = out.tiles.length;
    const rows = out.tiles[0].length;

    if (swapFloorWall) {
      const srcNorm = normalizeMazeData(data);
      const floorFreq = new Map();
      const wallFreq = new Map();
      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          if (srcNorm.tiles[x][y][0]) {
            const fc = srcNorm.colours[x][y][0] || 1;
            floorFreq.set(fc, (floorFreq.get(fc) || 0) + 1);
          }
        }
      }
      for (let x = 0; x <= cols; x++) {
        for (let y = 0; y <= rows; y++) {
          if (x < cols && hasTopWall(srcNorm.tiles, x, y)) {
            const hc = srcNorm.colours[x][y][1];
            wallFreq.set(hc, (wallFreq.get(hc) || 0) + 1);
          }
          if (y < rows && hasLeftWall(srcNorm.tiles, x, y)) {
            const vc = srcNorm.colours[x][y][2];
            wallFreq.set(vc, (wallFreq.get(vc) || 0) + 1);
          }
        }
      }
      const domFloor = findDominantColour(floorFreq, 1);
      const domWall = findDominantColour(wallFreq, domFloor);

      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          if (srcNorm.tiles[x][y][0]) {
            let nearWall = 0;
            if (hasTopWall(srcNorm.tiles, x, y)) nearWall = srcNorm.colours[x][y][1];
            else if (hasLeftWall(srcNorm.tiles, x, y)) nearWall = srcNorm.colours[x][y][2];
            else if (hasTopWall(srcNorm.tiles, x, y + 1)) nearWall = srcNorm.colours[x][y + 1][1];
            else if (hasLeftWall(srcNorm.tiles, x + 1, y)) nearWall = srcNorm.colours[x + 1][y][2];
            out.colours[x][y][0] = nearWall || domWall;
          }
        }
      }
      for (let x = 0; x <= cols; x++) {
        for (let y = 0; y <= rows; y++) {
          if (x < cols && hasTopWall(srcNorm.tiles, x, y)) {
            const adjFloor = isTilePresent(srcNorm.tiles, x, y)
              ? srcNorm.colours[x][y][0]
              : (isTilePresent(srcNorm.tiles, x, y - 1) ? srcNorm.colours[x][y - 1][0] : domFloor);
            out.colours[x][y][1] = adjFloor || domFloor;
          }
          if (y < rows && hasLeftWall(srcNorm.tiles, x, y)) {
            const adjFloor = isTilePresent(srcNorm.tiles, x, y)
              ? srcNorm.colours[x][y][0]
              : (isTilePresent(srcNorm.tiles, x - 1, y) ? srcNorm.colours[x - 1][y][0] : domFloor);
            out.colours[x][y][2] = adjFloor || domFloor;
          }
        }
      }
    }

    if (shufflePalette) {
      const usedSet = new Set();
      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          if (out.tiles[x][y][0]) usedSet.add(out.colours[x][y][0]);
        }
      }
      for (let x = 0; x <= cols; x++) {
        for (let y = 0; y <= rows; y++) {
          if (x < cols && hasTopWall(out.tiles, x, y)) usedSet.add(out.colours[x][y][1]);
          if (y < rows && hasLeftWall(out.tiles, x, y)) usedSet.add(out.colours[x][y][2]);
        }
      }
      const allIds = Array.from({ length: TT_COLOURS.length }, (_, i) => i + 1);
      const pool = pickRandomItems(allIds, allIds.length);
      const map = new Map();
      let idx = 0;
      for (const cid of usedSet) {
        let pick = pool[idx % pool.length];
        if (pick === cid && pool.length > 1) {
          idx++;
          pick = pool[idx % pool.length];
        }
        map.set(cid, pick);
        idx++;
      }
      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          if (out.tiles[x][y][0]) out.colours[x][y][0] = map.get(out.colours[x][y][0]) || 1;
        }
      }
      for (let x = 0; x <= cols; x++) {
        for (let y = 0; y <= rows; y++) {
          if (x < cols && hasTopWall(out.tiles, x, y)) out.colours[x][y][1] = map.get(out.colours[x][y][1]) || 1;
          if (y < rows && hasLeftWall(out.tiles, x, y)) out.colours[x][y][2] = map.get(out.colours[x][y][2]) || 1;
        }
      }
    }

    if (isValidColourId(floorId)) {
      for (let x = 0; x < cols; x++) {
        for (let y = 0; y < rows; y++) {
          if (out.tiles[x][y][0]) out.colours[x][y][0] = floorId;
        }
      }
    }

    if (isValidColourId(wallId)) {
      for (let x = 0; x <= cols; x++) {
        for (let y = 0; y <= rows; y++) {
          if (x < cols && hasTopWall(out.tiles, x, y)) out.colours[x][y][1] = wallId;
          if (y < rows && hasLeftWall(out.tiles, x, y)) out.colours[x][y][2] = wallId;
        }
      }
    }

    return out;
  }

  function generateRandomMazeData() {
    const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
    const cols = randInt(6, 12);
    const rows = randInt(5, 8);

    const present = Array.from({ length: cols }, () => Array(rows).fill(1));
    const shapeRoll = Math.random();
    if (shapeRoll < 0.25 && cols >= 7 && rows >= 6) {
      present[0][0] = 0;
      present[cols - 1][0] = 0;
      present[0][rows - 1] = 0;
      present[cols - 1][rows - 1] = 0;
    } else if (shapeRoll < 0.40 && cols >= 8 && rows >= 6) {
      const mx = Math.floor(cols / 2);
      const my = Math.floor(rows / 2);
      present[mx][my] = 0;
      if (cols % 2 === 0) present[mx - 1][my] = 0;
    }

    const cells = [];
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        if (present[x][y] === 1) cells.push([x, y]);
      }
    }

    const topW = Array.from({ length: cols }, (_, x) =>
      Array.from({ length: rows }, (_, y) => (present[x][y] && y > 0 && present[x][y - 1] ? 1 : 0))
    );
    const leftW = Array.from({ length: cols }, (_, x) =>
      Array.from({ length: rows }, (_, y) => (present[x][y] && x > 0 && present[x - 1][y] ? 1 : 0))
    );

    const removeWall = (x1, y1, x2, y2) => {
      if (x2 === x1 && y2 === y1 - 1) topW[x1][y1] = 0;
      else if (x2 === x1 && y2 === y1 + 1) topW[x2][y2] = 0;
      else if (x2 === x1 - 1 && y2 === y1) leftW[x1][y1] = 0;
      else if (x2 === x1 + 1 && y2 === y1) leftW[x2][y2] = 0;
    };

    const start = cells[Math.floor(Math.random() * cells.length)];
    const visited = new Set([`${start[0]},${start[1]}`]);
    const stack = [start];
    const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];

    while (stack.length) {
      const [cx, cy] = stack[stack.length - 1];
      const nbrs = [];
      for (const [dx, dy] of dirs) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx >= 0 && nx < cols && ny >= 0 && ny < rows && present[nx][ny] && !visited.has(`${nx},${ny}`)) {
          nbrs.push([nx, ny]);
        }
      }
      if (nbrs.length) {
        const [nx, ny] = nbrs[Math.floor(Math.random() * nbrs.length)];
        removeWall(cx, cy, nx, ny);
        visited.add(`${nx},${ny}`);
        stack.push([nx, ny]);
      } else {
        stack.pop();
      }
    }

    const internalWalls = [];
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        if (topW[x][y] === 1) internalWalls.push(['t', x, y]);
        if (leftW[x][y] === 1) internalWalls.push(['l', x, y]);
      }
    }
    const shuffledWalls = pickRandomItems(internalWalls, internalWalls.length);
    const openCount = Math.floor(shuffledWalls.length * (0.24 + Math.random() * 0.14));
    for (let i = 0; i < openCount; i++) {
      const [kind, wx, wy] = shuffledWalls[i];
      if (kind === 't') topW[wx][wy] = 0;
      else leftW[wx][wy] = 0;
    }

    const classicMode = Math.random() < 0.45;
    const floorId = classicMode ? randInt(1, 3) : randInt(1, TT_COLOURS.length);
    let wallId = classicMode ? floorId : randInt(1, TT_COLOURS.length);
    if (!classicMode && Math.random() < 0.35) wallId = floorId;
    const floorImgChoice = Math.random() < 0.7 ? 0 : 1;

    const tiles = makeEmptyGrid3(cols, rows, 0);
    const colours = makeEmptyGrid3(cols + 1, rows + 1, wallId);
    const floorImages = makeEmptyGrid1(cols, rows, 0);

    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        const p = present[x][y];
        tiles[x][y] = [p, p ? topW[x][y] : 0, p ? leftW[x][y] : 0];
        floorImages[x][y] = p ? floorImgChoice : 0;
        colours[x][y][0] = p ? floorId : 1;
      }
    }
    for (let x = 0; x <= cols; x++) {
      for (let y = 0; y <= rows; y++) {
        if (x < cols && hasTopWall(tiles, x, y)) colours[x][y][1] = wallId;
        if (y < rows && hasLeftWall(tiles, x, y)) colours[x][y][2] = wallId;
      }
    }

    const pickSpacedCells = (count, blockedSet) => {
      const pool = cells.filter(([x, y]) => !blockedSet.has(`${x},${y}`));
      if (!pool.length || count <= 0) return [];
      const chosen = [pool[Math.floor(Math.random() * pool.length)]];
      const chosenSet = new Set([`${chosen[0][0]},${chosen[0][1]}`]);
      while (chosen.length < count && chosen.length < pool.length) {
        let bestCell = null;
        let bestDist = -1;
        for (const [cx, cy] of pool) {
          const key = `${cx},${cy}`;
          if (chosenSet.has(key)) continue;
          let minD = Infinity;
          for (const [ox, oy] of chosen) {
            const d = Math.abs(cx - ox) + Math.abs(cy - oy);
            if (d < minD) minD = d;
          }
          const jitter = Math.random() * 0.6;
          if (minD + jitter > bestDist) {
            bestDist = minD + jitter;
            bestCell = [cx, cy];
          }
        }
        if (!bestCell) break;
        chosen.push(bestCell);
        chosenSet.add(`${bestCell[0]},${bestCell[1]}`);
      }
      return chosen;
    };

    const maxTanks = Math.max(2, Math.min(8, Math.floor(cells.length / 4)));
    const tankChoices = [2, 4, 6, 8].filter((n) => n <= maxTanks);
    const tankCount = tankChoices[Math.floor(Math.random() * tankChoices.length)] || 2;
    const tankCells = pickSpacedCells(tankCount, new Set());
    const tankSet = new Set(tankCells.map(([x, y]) => `${x},${y}`));

    const maxCrates = Math.max(2, Math.min(5, Math.floor(cells.length / 7)));
    const crateCount = randInt(2, maxCrates);
    const crateCells = pickSpacedCells(crateCount, tankSet);

    return {
      name: `Random ${cols}×${rows}`,
      data: {
        tiles,
        colours,
        floorImages,
        tankSpawns: tankCells.map(([x, y]) => ({ x, y })),
        crateSpawns: crateCells.map(([x, y]) => ({ x, y })),
      },
    };
  }

  function randomizeMazeInEditor() {
    const overlay = getMazeCreatorOverlay();
    if (!overlay || !overlay.showing || typeof overlay._showEditor !== 'function') {
      toast(t('errEditorUnavailable'), true);
      return;
    }
    try {
      const gen = generateRandomMazeData();
      const rawCurName = ((overlay.nameInput && typeof overlay.nameInput.val === 'function' ? overlay.nameInput.val() : '') || '').trim();
      const nextName = (!rawCurName || /^Random\s+\d+[×x]\d+$/i.test(rawCurName))
        ? gen.name
        : rawCurName.slice(0, MAX_NAME_LENGTH);
      const baseMeta = state.activeEditorMazeMeta ? { ...state.activeEditorMazeMeta } : {};
      overlay._showEditor({
        ...baseMeta,
        mazeId: state.libraryEditSession ? null : (baseMeta.mazeId ?? null),
        name: nextName,
        data: gen.data,
      });
      const dims = `${gen.data.tiles.length}×${gen.data.tiles[0].length}`;
      toast(t('toastRandomMaze', dims, gen.data.tankSpawns.length));
    } catch (e) {
      toast(t('toastFailed', e.message), true);
    }
  }

  function createRandomLibraryMazeInEditor() {
    const overlay = getMazeCreatorOverlay();
    if (!overlay || !overlay.showing || typeof overlay._showEditor !== 'function') {
      toast(t('errEditorUnavailable'), true);
      return;
    }
    ensureOverlayEditHooks(overlay);
    const gen = generateRandomMazeData();
    state.libraryEditSession = { mode: 'create', id: null, name: gen.name };
    closeModal();
    showEditBannerOnce();
    try {
      overlay._showEditor({
        mazeId: null,
        name: gen.name,
        data: gen.data,
      });
      const dims = `${gen.data.tiles.length}×${gen.data.tiles[0].length}`;
      toast(t('toastRandomMaze', dims, gen.data.tankSpawns.length));
    } catch (e) {
      clearLibraryEditSession();
      toast(t('toastFailed', e.message), true);
    }
  }

  function applyTransformInEditor(transformFn, onDoneToast) {
    const overlay = getMazeCreatorOverlay();
    if (!overlay || !overlay.showing || typeof overlay._showEditor !== 'function') {
      toast(t('errEditorUnavailable'), true);
      return;
    }
    try {
      const curData = overlay.model && typeof overlay.model.toData === 'function' ? overlay.model.toData() : null;
      if (!hasAnyMazeTile(curData)) {
        toast(t('errEmptyTransform'), true);
        return;
      }
      const curName = ((overlay.nameInput && typeof overlay.nameInput.val === 'function' ? overlay.nameInput.val() : '') || (state.activeEditorMazeMeta?.name || '')).slice(0, MAX_NAME_LENGTH);
      const rawNext = transformFn(curData);
      const wasDoubled = !!rawNext.__doubled;
      const nextData = {
        tiles: rawNext.tiles,
        colours: rawNext.colours,
        floorImages: rawNext.floorImages,
        tankSpawns: rawNext.tankSpawns,
        crateSpawns: rawNext.crateSpawns,
      };
      const baseMeta = state.activeEditorMazeMeta ? { ...state.activeEditorMazeMeta } : {};
      const nextMazeObj = {
        ...baseMeta,
        mazeId: state.libraryEditSession ? null : (baseMeta.mazeId ?? null),
        name: curName,
        data: nextData,
      };
      overlay._showEditor(nextMazeObj);
      if (typeof onDoneToast === 'function') toast(onDoneToast(nextData, wasDoubled));
    } catch (e) {
      toast(t('toastFailed', e.message), true);
    }
  }

  function setTextIfChanged(el, text) {
    if (el && el.textContent !== text) el.textContent = text;
  }

  function updateEditorToolbar() {
    if (!editorBarEl) return;
    const showEditor = state.barVisible && state.editorOpen && !state.modalOpen;
    const nextEdDisplay = showEditor ? 'flex' : 'none';
    if (editorBarEl.style.display !== nextEdDisplay) {
      editorBarEl.style.display = nextEdDisplay;
    }
    if (barEl) {
      const nextMainDisplay = (state.barVisible && !showEditor) ? 'flex' : 'none';
      if (barEl.style.display !== nextMainDisplay) {
        barEl.style.display = nextMainDisplay;
      }
    }
    setTextIfChanged(edRandomBtn, t('edRandom'));
    setTextIfChanged(edMirrorLRBtn, t('edMirrorLR'));
    setTextIfChanged(edMirrorTBBtn, t('edMirrorTB'));
    setTextIfChanged(edRotateBtn, t('edRotate90'));
    setTextIfChanged(edColorsBtn, t('edColors'));
    setTextIfChanged(edLibBtn, t('edLibraryBtn'));
  }

  function ensureOverlayEditHooks(overlay) {
    if (!overlay || overlay.__ttLibEditHooked__) return;
    overlay.__ttLibEditHooked__ = true;

    const origShowEditor = overlay._showEditor;
    if (typeof origShowEditor === 'function') {
      overlay._showEditor = function (maze) {
        state.activeEditorMazeMeta = maze ? { ...maze } : null;
        state.editorOpen = true;
        updateEditorToolbar();
        return origShowEditor.apply(this, arguments);
      };
    }

    const origShowList = overlay._showList;
    if (typeof origShowList === 'function') {
      overlay._showList = function () {
        state.editorOpen = false;
        state.activeEditorMazeMeta = null;
        updateEditorToolbar();
        return origShowList.apply(this, arguments);
      };
    }

    const origSave = overlay._save;
    if (typeof origSave === 'function') {
      overlay._save = function () {
        if (!state.libraryEditSession) {
          return origSave.apply(this, arguments);
        }
        try {
          const newData = this.model && typeof this.model.toData === 'function' ? this.model.toData() : null;
          if (!hasAnyMazeTile(newData)) {
            toast(t('errEmptyMazeEdit'), true);
            return;
          }
          const rawName = (this.nameInput && typeof this.nameInput.val === 'function' ? this.nameInput.val() : '') || '';
          const isCreate = state.libraryEditSession.mode === 'create';
          const fallbackName = isCreate ? 'Untitled' : (state.libraryEditSession.name || 'Untitled');
          const cleanName = (rawName.trim() || fallbackName).slice(0, MAX_NAME_LENGTH);
          const editId = state.libraryEditSession.id;
          const clonedNewData = JSON.parse(JSON.stringify(newData));

          if (isCreate) {
            const lib = loadLibrary();
            const newId = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
            lib.unshift({
              id: newId,
              name: cleanName,
              savedAt: new Date().toISOString(),
              data: clonedNewData,
            });
            saveLibrary(lib);
          } else {
            const lib = loadLibrary();
            const found = lib.find((m) => m.id === editId);
            if (found) {
              found.name = cleanName;
              found.data = clonedNewData;
              saveLibrary(lib);
            } else {
              ensureInLibrary(cleanName, clonedNewData);
            }
          }

          clearLibraryEditSession();
          if (typeof this._stopPendingSave === 'function') this._stopPendingSave();
          if (typeof this._showList === 'function') this._showList();
          openModal('library');
          toast(isCreate ? t('toastLibCreated', cleanName) : t('toastLibEdited', cleanName));
        } catch (e) {
          toast(t('toastFailed', e.message), true);
        }
      };
    }

    const origCancel = overlay._cancelEditing;
    if (typeof origCancel === 'function') {
      overlay._cancelEditing = function () {
        if (!state.libraryEditSession) {
          return origCancel.apply(this, arguments);
        }
        clearLibraryEditSession();
        if (typeof this._stopPendingSave === 'function') this._stopPendingSave();
        if (typeof this._showList === 'function') this._showList();
        openModal('library');
      };
    }

    const origHide = overlay.hide;
    if (typeof origHide === 'function') {
      overlay.hide = function () {
        state.editorOpen = false;
        state.activeEditorMazeMeta = null;
        updateEditorToolbar();
        clearLibraryEditSession();
        return origHide.apply(this, arguments);
      };
    }
  }

  function openLibraryMazeInEditor(item) {
    const overlay = getMazeCreatorOverlay();
    if (!overlay || !overlay.showing || typeof overlay._showEditor !== 'function') {
      toast(t('errEditorUnavailable'), true);
      return;
    }
    ensureOverlayEditHooks(overlay);
    const clonedData = JSON.parse(JSON.stringify(item.data));
    state.libraryEditSession = { mode: 'edit', id: item.id, name: item.name || 'Untitled' };
    closeModal();
    showEditBannerOnce();
    try {
      overlay._showEditor({
        mazeId: null,
        name: item.name || '',
        data: clonedData,
      });
    } catch (e) {
      clearLibraryEditSession();
      toast(t('toastFailed', e.message), true);
    }
  }

  function createNewLibraryMazeInEditor() {
    const overlay = getMazeCreatorOverlay();
    if (!overlay || !overlay.showing || typeof overlay._showEditor !== 'function') {
      toast(t('errEditorUnavailable'), true);
      return;
    }
    ensureOverlayEditHooks(overlay);
    state.libraryEditSession = { mode: 'create', id: null, name: '' };
    closeModal();
    showEditBannerOnce();
    try {
      overlay._showEditor(null);
    } catch (e) {
      clearLibraryEditSession();
      toast(t('toastFailed', e.message), true);
    }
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

  const AUTO_GROUP_DEFS = [
    { key: 'auto_fav', nameKey: 'autoGrpFav', match: (m) => !!m.favorite },
    { key: 'auto_2p',  nameKey: 'autoGrp2p',  match: (m) => { const n = m?.data?.tankSpawns?.length || 0; return n >= 1 && n <= 2; } },
    { key: 'auto_4p',  nameKey: 'autoGrp4p',  match: (m) => { const n = m?.data?.tankSpawns?.length || 0; return n >= 3 && n <= 4; } },
    { key: 'auto_6p',  nameKey: 'autoGrp6p',  match: (m) => { const n = m?.data?.tankSpawns?.length || 0; return n >= 5 && n <= 6; } },
    { key: 'auto_8p',  nameKey: 'autoGrp8p',  match: (m) => { const n = m?.data?.tankSpawns?.length || 0; return n >= 7; } },
  ];

  // Updates ONLY existing auto-groups (never recreates ones the user deleted)
  function syncExistingAutoGroups(lib) {
    const groups = loadGroups();
    if (!groups.length) return;
    let changed = false;
    for (const grp of groups) {
      if (!grp || !grp.autoKey) continue;
      const def = AUTO_GROUP_DEFS.find((d) => d.key === grp.autoKey);
      if (!def) continue;
      const nextIds = lib.filter(def.match).map((m) => m.id);
      const prevIds = Array.isArray(grp.mazeIds) ? grp.mazeIds : [];
      if (nextIds.length !== prevIds.length || nextIds.some((id, idx) => id !== prevIds[idx])) {
        grp.mazeIds = nextIds;
        grp.updatedAt = new Date().toISOString();
        changed = true;
      }
    }
    if (changed) {
      localStorage.setItem(GROUPS_KEY, JSON.stringify(groups));
    }
  }

  // 1-click button handler: creates any missing auto-groups (2P/4P/6P/8P + Favorites) & syncs all of them
  function createOrSyncAutoGroups() {
    const lib = loadLibrary();
    const groups = loadGroups();
    let created = 0;
    let synced = 0;

    for (let i = AUTO_GROUP_DEFS.length - 1; i >= 0; i--) {
      const def = AUTO_GROUP_DEFS[i];
      const matchingIds = lib.filter(def.match).map((m) => m.id);
      const existing = groups.find((g) => g && g.autoKey === def.key);
      if (existing) {
        existing.mazeIds = matchingIds;
        existing.updatedAt = new Date().toISOString();
        synced++;
      } else {
        groups.unshift({
          id: 'g_' + def.key + '_' + Date.now().toString(36) + '_' + i,
          autoKey: def.key,
          name: t(def.nameKey),
          mazeIds: matchingIds,
          updatedAt: new Date().toISOString(),
        });
        created++;
        synced++;
      }
    }

    saveGroups(groups);
    return { created, synced };
  }

  function saveLibrary(list) {
    localStorage.setItem(LIBRARY_KEY, JSON.stringify(list));
    syncExistingAutoGroups(list);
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

  function buildDuplicateName(baseName, existingNames) {
    const raw = (baseName || 'Untitled').trim() || 'Untitled';
    const used = new Set(existingNames.map((n) => (n || '').trim().toLowerCase()));
    const makeCandidate = (suf) => raw.slice(0, Math.max(1, MAX_NAME_LENGTH - suf.length)) + suf;
    let cand = makeCandidate(' Copy');
    let idx = 2;
    while (used.has(cand.toLowerCase()) && idx < 200) {
      cand = makeCandidate(` Copy ${idx}`);
      idx++;
    }
    return cand;
  }

  function sanitizeMazeEntry(obj, fallbackName = 'Imported Maze') {
    if (!obj || typeof obj !== 'object') return null;
    let name = fallbackName;
    let data = null;
    if (obj.data && Array.isArray(obj.data.tiles)) {
      name = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : fallbackName;
      data = obj.data;
    } else if (Array.isArray(obj.tiles)) {
      name = typeof obj.name === 'string' && obj.name.trim() ? obj.name.trim() : fallbackName;
      data = obj;
    } else {
      return null;
    }
    if (!Array.isArray(data.tiles) || !data.tiles.length || !Array.isArray(data.tiles[0])) return null;
    return {
      name: name.slice(0, MAX_NAME_LENGTH),
      data: {
        tiles: data.tiles,
        tankSpawns: Array.isArray(data.tankSpawns) ? data.tankSpawns : [],
        crateSpawns: Array.isArray(data.crateSpawns) ? data.crateSpawns : [],
        colours: Array.isArray(data.colours) ? data.colours : [],
        floorImages: Array.isArray(data.floorImages) ? data.floorImages : [],
      },
    };
  }

  function parseBulkMazeInput(rawText, fallbackName = 'Imported Maze') {
    const text = (rawText || '').trim();
    if (!text) return { items: [], skipped: 0 };

    if (text.startsWith('{') || text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          const items = [];
          let skipped = 0;
          for (const el of parsed) {
            const entry = sanitizeMazeEntry(el, fallbackName);
            if (entry) items.push(entry);
            else skipped++;
          }
          return { items, skipped };
        }
        if (parsed && Array.isArray(parsed.mazes)) {
          const items = [];
          let skipped = 0;
          for (const el of parsed.mazes) {
            const entry = sanitizeMazeEntry(el, fallbackName);
            if (entry) items.push(entry);
            else skipped++;
          }
          return { items, skipped };
        }
        const single = sanitizeMazeEntry(parsed, fallbackName);
        return single ? { items: [single], skipped: 0 } : { items: [], skipped: 1 };
      } catch (_) {}
    }

    const codeMatches = text.match(/TTMAZE1:[A-Za-z0-9+/=_-]+/g);
    if (codeMatches && codeMatches.length > 0) {
      const items = [];
      let skipped = 0;
      for (const code of codeMatches) {
        try {
          const decoded = JSON.parse(fromBase64(code.slice(CODE_PREFIX.length)));
          const entry = sanitizeMazeEntry(decoded, fallbackName);
          if (entry) items.push(entry);
          else skipped++;
        } catch (_) {
          skipped++;
        }
      }
      return { items, skipped };
    }

    const lines = text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
    const items = [];
    let skipped = 0;
    for (const ln of lines) {
      try {
        items.push(parseMazeInput(ln));
      } catch (_) {
        skipped++;
      }
    }
    return { items, skipped };
  }

  function detectPlayerId() {
    try {
      const ov = getMazeCreatorOverlay();
      if (ov && ov.playerId) {
        setActivePlayerId(ov.playerId);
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

    for (let i = 0; i < replaceCount; i++) {
      doneOps++;
      if (onProgress) onProgress(t('progressLoading', doneOps, totalOps));
      const m = targetList[i];
      const cleanName = (m.name || 'Maze').slice(0, MAX_NAME_LENGTH);
      await rpcCall('tanktrouble.customMaze.saveMaze', [pid, Number(existing[i].mazeId), cleanName, m.data]);
      loadedCount++;
      await sleep(140);
    }

    for (let i = replaceCount; i < targetList.length; i++) {
      doneOps++;
      if (onProgress) onProgress(t('progressLoading', doneOps, totalOps));
      const m = targetList[i];
      const cleanName = (m.name || 'Maze').slice(0, MAX_NAME_LENGTH);
      try {
        await rpcCall('tanktrouble.customMaze.saveMaze', [pid, null, cleanName, m.data]);
        loadedCount++;
        await sleep(140);
      } catch (e) {
        if (/premium|limit|max|more/i.test(e.message || '')) {
          state.slotLimit = loadedCount || 3;
          hitServerLimit = true;
          break;
        }
        throw e;
      }
    }

    for (let i = existing.length - 1; i >= targetList.length; i--) {
      doneOps++;
      if (onProgress) onProgress(t('progressClearing', doneOps, totalOps));
      await rpcCall('tanktrouble.customMaze.deleteMaze', [pid, Number(existing[i].mazeId)]);
      await sleep(140);
    }

    await refreshGameMazes(true);
    const liveRefreshed = refreshMazeCreatorInPlace();

    return {
      loadedCount,
      truncated: truncatedByKnownLimit || hitServerLimit,
      liveRefreshed,
    };
  }

  // --- Optimized Round Auto-Rotate & Per-Player Original Slot Backup ---
  function getSlotBackupKey(pid) {
    return `${SLOT_BACKUP_PREFIX}${encodeURIComponent(String(pid))}`;
  }

  function getSlotBackup(pid) {
    if (!pid) return null;
    try {
      const raw = localStorage.getItem(getSlotBackupKey(pid));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (String(parsed.playerId) !== String(pid) || !Array.isArray(parsed.mazes)) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function ensureSlotBackup(pid) {
    if (!pid) throw new Error(t('errNoPlayerId'));
    if (getSlotBackup(pid)) return;
    const payload = JSON.stringify({
      playerId: String(pid),
      mazes: state.gameMazes.map((m) => ({ name: m.name, data: m.data })),
      savedAt: new Date().toISOString(),
    });
    localStorage.setItem(getSlotBackupKey(pid), payload);
  }

  function getEligibleRotationGroups() {
    const selected = rotationSettings.groupIds;
    const lib = loadLibrary();
    return loadGroups()
      .filter((g) => !selected.length || selected.includes(g.id))
      .map((g) => ({ group: g, mazes: resolveGroupMazes(g, lib) }))
      .filter((entry) => entry.mazes.length > 0);
  }

  function matchesTankFilter(maze, filter) {
    if (!filter || filter === 'any') return true;
    const tc = Array.isArray(maze?.data?.tankSpawns) ? maze.data.tankSpawns.length : 0;
    if (filter === '2-4') return tc >= 2 && tc <= 4;
    if (filter === '4+') return tc >= 4;
    if (filter === '6+') return tc >= 6;
    return true;
  }

  function getRotationPool() {
    const selected = rotationSettings.groupIds.filter((id) => id && id !== '__ALL__');
    const filter = rotationSettings.tankFilter || 'any';
    let entries;
    if (!selected.length) {
      const lib = loadLibrary();
      const label = t('rotAllLibrary');
      entries = lib.map((maze) => ({ group: label, maze }));
    } else {
      const groups = getEligibleRotationGroups();
      entries = groups.flatMap((g) => g.mazes.map((maze) => ({ group: g.group.name || t('unnamed'), maze })));
    }
    entries = entries.filter((entry) => matchesTankFilter(entry.maze, filter));
    const unique = new Map(entries.map((entry) => [entry.maze.id, entry]));
    return { entries, unique };
  }

  function getRotationPoolError() {
    return (rotationSettings.tankFilter && rotationSettings.tankFilter !== 'any')
      ? t('rotNoTankMatch')
      : t('rotNeed3Mazes');
  }

  function selectSingleRotationMaze(activeSlots) {
    const { entries, unique } = getRotationPool();
    if (!unique.size) {
      throw new Error(getRotationPoolError());
    }
    const activeFingerprints = new Set(
      activeSlots.map((m) => mazeFingerprint(m.name, m.data))
    );
    const candidates = [...unique.values()].filter(
      (entry) => !activeFingerprints.has(mazeFingerprint(entry.maze.name, entry.maze.data))
    );
    const pool = candidates.length ? candidates : [...unique.values()];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return { group: picked.group, maze: picked.maze };
  }

  function selectRotationMazes() {
    const groups = getEligibleRotationGroups();
    const entries = groups.flatMap((g) => g.mazes.map((maze) => ({ group: g, maze })));
    const unique = new Map(entries.map((entry) => [entry.maze.id, entry.maze]));
    if (unique.size < ROTATION_SLOT_COUNT) {
      throw new Error(t('rotNeed3Mazes'));
    }
    const chosenGroup = entries[Math.floor(Math.random() * entries.length)].group;
    const chosen = pickRandomItems(chosenGroup.mazes, Math.min(ROTATION_SLOT_COUNT, chosenGroup.mazes.length));
    const chosenIds = new Set(chosen.map((m) => m.id));
    if (chosen.length < ROTATION_SLOT_COUNT) {
      const remaining = [...unique.values()].filter((m) => !chosenIds.has(m.id));
      chosen.push(...pickRandomItems(remaining, ROTATION_SLOT_COUNT - chosen.length));
    }
    return { group: chosenGroup.group.name || t('unnamed'), mazes: chosen };
  }

  function refreshAutoRotateView() {
    if (!state.modalOpen) return;
    if (state.activeTab === 'library') {
      const active = document.activeElement;
      const wasSearch = !!(active && active.classList && active.classList.contains('tt-lib-search'));
      const selStart = wasSearch ? active.selectionStart : null;
      const selEnd = wasSearch ? active.selectionEnd : null;
      renderBody();
      if (wasSearch && bodyEl) {
        const nextSearch = bodyEl.querySelector('.tt-lib-search');
        if (nextSearch) {
          nextSearch.focus();
          if (selStart !== null && selEnd !== null) {
            try { nextSearch.setSelectionRange(selStart, selEnd); } catch (_) {}
          }
        }
      }
    } else if (state.activeTab === 'game') {
      renderBody();
    }
  }

  async function startAutoRotate() {
    if (state.isBusy) return;
    state.isBusy = true;
    try {
      if (!getRotationPool().unique.size) throw new Error(getRotationPoolError());
      if (!(await refreshGameMazes(true))) throw new Error(t('errNoPlayerId'));
      const pid = detectPlayerId();
      if (!pid || getEffectiveMaxSlots() < 1 || !state.gameMazes.length) {
        throw new Error(t('rotNeed3Slots'));
      }
      ensureSlotBackup(pid);
      rotation.playerId = String(pid);
      if (rotation.pendingTimer) {
        clearTimeout(rotation.pendingTimer);
        rotation.pendingTimer = null;
      }
      rotation.usedMazeIds.clear();
      rotation.lastRoundMazeId = null;
      rotation.enabled = true;
      rotation.statusKey = 'rotStatusWaiting';
      rotation.statusArg = null;
      if (
        rotation.currentRoundMazeId != null &&
        state.gameMazes.some((m) => Number(m.mazeId) === Number(rotation.currentRoundMazeId))
      ) {
        markOwnedMazeUsed(rotation.currentRoundMazeId);
        scheduleUsedMazeRotation();
      }
      toast(t('rotEnabledToast'));
    } catch (e) {
      rotation.enabled = false;
      rotation.statusKey = 'rotStatusStopped';
      rotation.statusArg = e.message;
      toast(e.message, true);
    } finally {
      state.isBusy = false;
      refreshAutoRotateView();
    }
  }

  function stopAutoRotate() {
    rotation.enabled = false;
    if (rotation.pendingTimer) {
      clearTimeout(rotation.pendingTimer);
      rotation.pendingTimer = null;
    }
    rotation.usedMazeIds.clear();
    rotation.lastRoundMazeId = null;
    rotation.statusKey = 'rotStatusOff';
    rotation.statusArg = null;
    toast(t('rotDisabledToast'));
    refreshAutoRotateView();
  }

  function markOwnedMazeUsed(mazeId) {
    if (mazeId == null) return;
    const id = Number(mazeId);
    rotation.usedMazeIds.add(id);
    rotation.lastRoundMazeId = id;
  }

  function scheduleUsedMazeRotation() {
    if (!rotation.enabled) return;
    if (rotation.pendingTimer) clearTimeout(rotation.pendingTimer);
    rotation.pendingTimer = setTimeout(() => {
      rotation.pendingTimer = null;
      if (!rotation.enabled) return;
      if (rotation.usedMazeIds.size || rotation.lastRoundMazeId != null) {
        onRotationCountdown();
      }
    }, 1200);
  }

  // Triggered whenever TankTrouble loads a custom maze in a live round (calls getMazeVotes([mazeId]))
  function onCustomMazePlayed(playedId) {
    const id = Number(playedId);
    if (!Number.isFinite(id)) return;
    rotation.currentRoundMazeId = id;
    if (!state.gameMazes.length) return;
    const isOwned = state.gameMazes.some((m) => Number(m.mazeId) === id);
    if (!isOwned) return;
    markOwnedMazeUsed(id);
    if (rotation.enabled) {
      scheduleUsedMazeRotation();
    }
  }

  function pickTargetSlotIndex(maxSlots, automatic) {
    const usableCount = Math.min(state.gameMazes.length, maxSlots);
    if (!usableCount) return -1;

    if (automatic) {
      // Strictly replace ONLY a map of yours that was actually used in the round
      if (rotation.lastRoundMazeId != null) {
        const lastIdx = state.gameMazes.findIndex(
          (m, idx) => idx < usableCount && Number(m.mazeId) === Number(rotation.lastRoundMazeId)
        );
        if (lastIdx >= 0) return lastIdx;
      }
      const usedIndices = [];
      for (let i = 0; i < usableCount; i++) {
        if (rotation.usedMazeIds.has(Number(state.gameMazes[i].mazeId))) {
          usedIndices.push(i);
        }
      }
      if (usedIndices.length) {
        return usedIndices[Math.floor(Math.random() * usedIndices.length)];
      }
      // None of your maps were used this round -> do NOT swap anything
      return -1;
    }

    // Manual "Swap 1 Now" covers ALL slots #1..#max
    return Math.floor(Math.random() * usableCount);
  }

  // Replaces 1 used maze (automatic) or 1 random maze (manual) across #1..#max
  async function replaceOneRotationMaze(automatic) {
    const pid = detectPlayerId();
    if (!pid) throw new Error(t('errNoPlayerId'));
    if (rotation.enabled && rotation.playerId && String(pid) !== rotation.playerId) {
      throw new Error(t('rotPlayerChanged'));
    }

    if (!automatic || !state.gameMazes.length) {
      if (!(await refreshGameMazes(true))) throw new Error(t('errNoPlayerId'));
    }

    const maxSlots = getEffectiveMaxSlots();
    if (!state.gameMazes.length || maxSlots < 1) {
      throw new Error(t('rotNeed3Slots'));
    }
    ensureSlotBackup(pid);

    const slotIdx = pickTargetSlotIndex(maxSlots, automatic);
    if (slotIdx < 0) {
      if (automatic) return false;
      throw new Error(t('rotNeed3Slots'));
    }

    const activeSlots = state.gameMazes.slice(0, maxSlots);
    const selection = selectSingleRotationMaze(activeSlots);
    const targetMaze = state.gameMazes[slotIdx];
    const targetId = Number(targetMaze.mazeId);
    const cleanName = (selection.maze.name || 'Maze').slice(0, MAX_NAME_LENGTH);

    rotation.statusKey = 'rotStatusUpdating';
    rotation.statusArg = selection.group;
    refreshAutoRotateView();

    const out = await rpcCall('tanktrouble.customMaze.saveMaze', [pid, targetId, cleanName, selection.maze.data]);
    const savedId = out?.mazeId ?? targetId;
    state.gameMazes[slotIdx] = {
      ...targetMaze,
      mazeId: savedId,
      name: cleanName,
      data: selection.maze.data,
    };

    // Consume the used marker so the same slot isn't repeatedly replaced without being used again
    rotation.usedMazeIds.delete(targetId);
    rotation.usedMazeIds.delete(Number(savedId));
    if (Number(rotation.lastRoundMazeId) === targetId) {
      rotation.lastRoundMazeId = null;
    }

    refreshMazeCreatorInPlace();
    rotation.lastLoaded = [`#${slotIdx + 1} ${cleanName}`];
    rotation.lastGroup = selection.group || '';
  }

  async function performRandomRotation(automatic) {
    if (state.isBusy || (automatic && !rotation.enabled)) return;
    state.isBusy = true;
    try {
      await replaceOneRotationMaze(automatic);
      rotation.statusKey = automatic ? 'rotStatusWaiting' : 'rotStatusLoaded';
      rotation.statusArg = null;
      if (!automatic) toast(t('rotRandomDoneToast'));
    } catch (e) {
      if (automatic) rotation.enabled = false;
      rotation.statusKey = 'rotStatusStopped';
      rotation.statusArg = e.message;
      toast(t('rotStatusStopped', e.message), true);
    } finally {
      state.isBusy = false;
      refreshAutoRotateView();
    }
  }

  function onRotationCountdown() {
    const now = Date.now();
    if (now - rotation.lastCountdownAt < ROTATION_COOLDOWN_MS || state.isBusy) return;
    rotation.lastCountdownAt = now;
    performRandomRotation(true);
  }

  async function restoreOriginalSlots() {
    if (state.isBusy || rotation.enabled) return;
    state.isBusy = true;
    try {
      if (!(await refreshGameMazes(true))) throw new Error(t('errNoPlayerId'));
      const pid = detectPlayerId();
      const backup = getSlotBackup(pid);
      if (!backup) throw new Error(t('rotNoBackup'));
      const dt = new Date(backup.savedAt).toLocaleString();
      if (!(await showDialog({ title: t('rotRestoreBtn'), message: t('rotConfirmRestore', backup.mazes.length, dt), confirmText: t('rotRestoreBtn'), confirmVariant: 'blue' }))) return;
      await applyMapGroup(backup.mazes);
      rotation.statusKey = 'rotStatusRestored';
      rotation.statusArg = null;
      toast(t('rotRestoredToast'));
    } catch (e) {
      rotation.statusKey = 'rotStatusStopped';
      rotation.statusArg = e.message;
      toast(t('toastFailed', e.message), true);
    } finally {
      state.isBusy = false;
      refreshAutoRotateView();
    }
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

  function getBaseColourCss(colourId) {
    const base = TT_COLOURS[(colourId || 1) - 1] ?? TT_COLOURS[0];
    return `#${base.toString(16).padStart(6, '0')}`;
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
        if (typeof sp?.x === 'number' && typeof sp?.y === 'number') drawSpawnExact(ctx, 'tank', sp.x, sp.y);
      }
    }
    if (Array.isArray(data.crateSpawns)) {
      for (const sp of data.crateSpawns) {
        if (typeof sp?.x === 'number' && typeof sp?.y === 'number') drawSpawnExact(ctx, 'crate', sp.x, sp.y);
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

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  async function downloadMazePng(name, data) {
    try {
      const tiles = data?.tiles;
      if (!Array.isArray(tiles) || !tiles.length || !Array.isArray(tiles[0])) {
        throw new Error(t('errInvalidGrid'));
      }
      await ensureSpritesLoaded();

      const cols = tiles.length;
      const rows = tiles[0].length;
      const isDark = state.theme === 'dark';

      const maxMazeW = 1080;
      const maxMazeH = 740;
      const tilePx = Math.max(12, Math.min(96, Math.floor(Math.min(maxMazeW / (cols + 0.5), maxMazeH / (rows + 0.5)))));
      const mazeW = Math.max(360, Math.round((cols + 0.5) * tilePx));
      const mazeH = Math.max(240, Math.round((rows + 0.5) * tilePx));

      const outerPad = 24;
      const innerPad = 20;
      const footerH = 58;
      const cardW = Math.max(460, mazeW + innerPad * 2);
      const cardH = mazeH + innerPad * 2 + footerH;
      const outW = cardW + outerPad * 2;
      const outH = cardH + outerPad * 2;

      const mazeCanvas = document.createElement('canvas');
      mazeCanvas.width = mazeW;
      mazeCanvas.height = mazeH;
      renderMazeToCanvas(mazeCanvas, data);

      const out = document.createElement('canvas');
      out.width = outW;
      out.height = outH;
      const ctx = out.getContext('2d');

      ctx.fillStyle = isDark ? '#181c23' : '#e6eaef';
      ctx.fillRect(0, 0, outW, outH);

      roundRectPath(ctx, outerPad, outerPad, cardW, cardH, 16);
      ctx.fillStyle = isDark ? '#262c36' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = isDark ? '#434c5c' : '#c3c9d1';
      ctx.stroke();

      const trayX = outerPad + innerPad;
      const trayY = outerPad + innerPad;
      const trayW = cardW - innerPad * 2;
      const trayH = mazeH;
      roundRectPath(ctx, trayX, trayY, trayW, trayH, 10);
      ctx.fillStyle = isDark ? '#323946' : '#e8edf3';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = isDark ? '#485264' : '#d3dae4';
      ctx.stroke();

      const drawX = trayX + Math.round((trayW - mazeW) / 2);
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.drawImage(mazeCanvas, drawX, trayY);
      ctx.restore();

      const footY = trayY + trayH + Math.round(footerH / 2) + 2;
      const displayName = (name || t('unnamed')).slice(0, MAX_NAME_LENGTH);
      const tanks = Array.isArray(data.tankSpawns) ? data.tankSpawns.length : 0;
      const crates = Array.isArray(data.crateSpawns) ? data.crateSpawns.length : 0;
      const metaText = `${cols}×${rows}  •  ${tanks}T  •  ${crates}C  •  TankTrouble`;

      ctx.fillStyle = isDark ? '#edf1f7' : '#222830';
      ctx.font = '800 22px "Arial Rounded MT Bold", Arial, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(displayName, trayX + 4, footY, Math.max(120, trayW - 260));

      ctx.fillStyle = isDark ? '#a6b0c0' : '#5a6470';
      ctx.font = '700 15px Arial, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(metaText, trayX + trayW - 4, footY);

      const safe = (name || 'maze').replace(/[^a-z0-9_-]+/gi, '_');
      const triggerUrl = (url, revoke) => {
        const a = document.createElement('a');
        a.href = url;
        a.download = `tt-maze-${safe}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (revoke) setTimeout(() => URL.revokeObjectURL(url), 1000);
      };

      if (typeof out.toBlob === 'function') {
        out.toBlob((blob) => {
          if (blob) triggerUrl(URL.createObjectURL(blob), true);
          else triggerUrl(out.toDataURL('image/png'), false);
        }, 'image/png');
      } else {
        triggerUrl(out.toDataURL('image/png'), false);
      }
      toast(t('toastPngDown'));
    } catch (e) {
      toast(t('toastPngFail', e.message), true);
    }
  }

  async function copyText(str, msg) {
    try {
      await navigator.clipboard.writeText(str);
      toast(msg || t('toastCopied', ''));
    } catch (_) {
      await showDialog({ title: t('copyCode'), message: t('promptCopy'), inputValue: str, maxLength: null, confirmText: 'OK', confirmVariant: 'blue' });
    }
  }

  // --- UI ---
  let barEl, barExpBtn, barImpBtn, barLibBtn, barGrpBtn, barThemeBtn, barLangBtn;
  let backdropEl, titleEl, refreshBtn, modalThemeBtn, modalLangBtn, bodyEl, toastEl, creditPrefixEl;
  let langMenuEl = null, langMenuAnchor = null, activeDialogCancel = null, activeColorClose = null, editBannerEl = null, editBannerTimer = null;
  let editorBarEl = null, edRandomBtn = null, edMirrorLRBtn = null, edMirrorTBBtn = null, edRotateBtn = null, edColorsBtn = null, edLibBtn = null;
  let tabBtns = {};

  function toast(msg, isErr = false) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.toggle('is-err', !!isErr);
    toastEl.style.opacity = '1';
    clearTimeout(toastEl._t);
    toastEl._t = setTimeout(() => { toastEl.style.opacity = '0'; }, 3800);
  }

  function updateStaticLabels() {
    setTextIfChanged(barExpBtn, t('barExport'));
    setTextIfChanged(barImpBtn, t('barImport'));
    setTextIfChanged(barLibBtn, t('barLibrary', loadLibrary().length));
    setTextIfChanged(barGrpBtn, t('barGroups', loadGroups().length));
    if (barLangBtn) {
      setTextIfChanged(barLangBtn, `${t('langBtn')} ▾`);
      barLangBtn.title = t('langTooltip');
    }
    setTextIfChanged(titleEl, t('title'));
    setTextIfChanged(refreshBtn, t('refresh'));
    if (modalLangBtn) {
      setTextIfChanged(modalLangBtn, `${t('langBtn')} ▾`);
      modalLangBtn.title = t('langTooltip');
    }
    setTextIfChanged(creditPrefixEl, t('madeByPrefix'));
    setTextIfChanged(tabBtns.game, t('tabGame'));
    setTextIfChanged(tabBtns.library, t('tabLibrary'));
    setTextIfChanged(tabBtns.groups, t('tabGroups'));
    setTextIfChanged(tabBtns.import, t('tabImport'));
    updateEditBanner();
    updateEditorToolbar();
  }

  function injectStyles() {
    const style = document.createElement('style');
    style.textContent = `
      /* Official TankTrouble Light Theme (matches native Maze Creator UI) */
      :root {
        --tt-display-font: 'TankTrouble', 'Arial Rounded MT Bold', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
        --tt-ui-font: 'Arial Rounded MT Bold', Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif;
        --tt-body-font: Arial, Helvetica, 'PingFang SC', 'Microsoft YaHei', sans-serif;
        --tt-bar-bg: rgba(245, 246, 248, 0.96);
        --tt-bar-border: #bfc6d0;
        --tt-backdrop: rgba(0, 0, 0, 0.58);
        --tt-modal-bg: #f0f2f5;
        --tt-modal-border: #c3c9d1;
        --tt-header-bg: linear-gradient(180deg, #ffffff 0%, #e4e8ee 100%);
        --tt-header-border: #c8cfd8;
        --tt-tabs-bg: #e6eaef;
        --tt-tabs-border: #cfd5de;
        --tt-card-bg: #ffffff;
        --tt-card-border: #d1d7e0;
        --tt-card-shadow: 0 2px 5px rgba(0, 0, 0, 0.06);
        --tt-preview-bg: #e8edf3;
        --tt-preview-border: #d3dae4;
        --tt-text: #222830;
        --tt-title-text: #2c343e;
        --tt-muted: #5a6470;
        --tt-input-bg: #ffffff;
        --tt-input-border: #c2c9d3;
        --tt-tab-bg: linear-gradient(180deg, #ffffff 0%, #eef1f5 100%);
        --tt-tab-border: #c2c9d3;
        --tt-tab-text: #3c4550;
        --tt-btn-grey-bg: linear-gradient(180deg, #ffffff 0%, #e1e5eb 100%);
        --tt-btn-grey-border: #b5bec9;
        --tt-btn-grey-text: #2b323b;
        --tt-btn-grey-lip: #9aa4b2;
        --tt-badge-bg: #e3eefc;
        --tt-badge-text: #155aa1;
        --tt-badge-border: #b6d3f7;
        --tt-badge-empty-bg: #f3e8ff;
        --tt-badge-empty-text: #6b21a8;
        --tt-badge-empty-border: #d8b4fe;
        --tt-pill-bg: #eef1f6;
        --tt-pill-text: #4a535e;
        --tt-pick-hover: #7eb5ec;
        --tt-pick-sel-bg: #eef6ff;
        --tt-pick-sel-border: #1c72c9;
        --tt-rot-bg: linear-gradient(180deg, #f8fbff 0%, #eaf2fc 100%);
        --tt-rot-border: #b6d3f7;
        --tt-link: #1c72c9;
      }

      /* Official TankTrouble Dark Theme (same chunky 3D bevels, dark charcoal surfaces) */
      html[data-tt-maze-theme='dark'] {
        --tt-bar-bg: rgba(34, 39, 47, 0.96);
        --tt-bar-border: #4d5666;
        --tt-backdrop: rgba(0, 0, 0, 0.72);
        --tt-modal-bg: #1e232b;
        --tt-modal-border: #434c5c;
        --tt-header-bg: linear-gradient(180deg, #2b323e 0%, #212731 100%);
        --tt-header-border: #3d4656;
        --tt-tabs-bg: #181c23;
        --tt-tabs-border: #343c4a;
        --tt-card-bg: #262c36;
        --tt-card-border: #3c4556;
        --tt-card-shadow: 0 2px 6px rgba(0, 0, 0, 0.28);
        --tt-preview-bg: #323946;
        --tt-preview-border: #485264;
        --tt-text: #edf1f7;
        --tt-title-text: #f4f7fb;
        --tt-muted: #a6b0c0;
        --tt-input-bg: #191e25;
        --tt-input-border: #434d5e;
        --tt-tab-bg: linear-gradient(180deg, #313846 0%, #262c37 100%);
        --tt-tab-border: #444e60;
        --tt-tab-text: #d5dce6;
        --tt-btn-grey-bg: linear-gradient(180deg, #3a4250 0%, #2a303b 100%);
        --tt-btn-grey-border: #4e586a;
        --tt-btn-grey-text: #eef2f8;
        --tt-btn-grey-lip: #1d222b;
        --tt-badge-bg: #243854;
        --tt-badge-text: #9bc5ff;
        --tt-badge-border: #3b5d8a;
        --tt-badge-empty-bg: #37254a;
        --tt-badge-empty-text: #dfb8ff;
        --tt-badge-empty-border: #5f3e82;
        --tt-pill-bg: #303744;
        --tt-pill-text: #c2cbd8;
        --tt-pick-hover: #589be0;
        --tt-pick-sel-bg: #213752;
        --tt-pick-sel-border: #4a9df0;
        --tt-rot-bg: linear-gradient(180deg, #273242 0%, #202937 100%);
        --tt-rot-border: #3d5575;
        --tt-link: #6cb4ff;
      }

      /* Prevent TankTrouble's global button/input CSS from bleeding into our UI */
      #tt-maze-bar button,
      #tt-editor-tools button,
      #tt-maze-backdrop button,
      #tt-color-backdrop button,
      #tt-lang-menu button {
        margin: 0;
        line-height: 1.2;
        text-transform: none;
        letter-spacing: 0.2px;
      }

      #tt-maze-bar {
        position: fixed; top: 8px; left: 50%; transform: translateX(-50%);
        z-index: 99998; display: none; gap: 7px; align-items: center;
        flex-wrap: nowrap; white-space: nowrap;
        padding: 5px 9px; border-radius: 9px;
        background: var(--tt-bar-bg);
        border: 3px solid var(--tt-bar-border);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.42);
        font-family: var(--tt-display-font);
      }

      .tt-btn {
        cursor: pointer; border-radius: 7px; padding: 6px 12px;
        font-family: var(--tt-ui-font);
        font-size: 13px; font-weight: 800;
        white-space: nowrap; flex-shrink: 0;
        transition: transform 0.08s ease, filter 0.12s ease;
        user-select: none;
      }
      .tt-btn:hover:not(:disabled) { filter: brightness(1.07); }
      .tt-btn:active:not(:disabled) { transform: translateY(1px); }
      .tt-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
        filter: grayscale(0.25);
      }
      .tt-btn-blue, .tt-btn-blue:disabled {
        background: linear-gradient(180deg, #3a96ec 0%, #1c72c9 100%);
        border: 2px solid #155aa1; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35);
        box-shadow: 0 2px 0 #11477f;
      }
      .tt-btn-green, .tt-btn-green:disabled {
        background: linear-gradient(180deg, #34b857 0%, #208c3d 100%);
        border: 2px solid #176c2e; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.3);
        box-shadow: 0 2px 0 #125624;
      }
      .tt-btn-grey, .tt-btn-grey:disabled {
        background: var(--tt-btn-grey-bg);
        border: 2px solid var(--tt-btn-grey-border); color: var(--tt-btn-grey-text);
        text-shadow: none;
        box-shadow: 0 2px 0 var(--tt-btn-grey-lip);
      }
      .tt-btn-red, .tt-btn-red:disabled {
        background: linear-gradient(180deg, #f45151 0%, #d32f2f 100%);
        border: 2px solid #a81d1d; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.35);
        box-shadow: 0 2px 0 #8a1616;
      }
      .tt-btn-sm { padding: 5px 10px; font-size: 12px; }

      #tt-maze-backdrop {
        position: fixed; inset: 0; z-index: 99999;
        background: var(--tt-backdrop);
        display: none; align-items: center; justify-content: center;
        font-family: var(--tt-body-font); color: var(--tt-text);
      }
      #tt-maze-modal {
        width: min(760px, 94vw); max-height: 85vh;
        background: var(--tt-modal-bg); border: 4px solid var(--tt-modal-border); border-radius: 12px;
        display: flex; flex-direction: column; overflow: hidden;
        box-shadow: 0 18px 50px rgba(0, 0, 0, 0.55);
      }
      html[data-tt-maze-theme='dark'] #tt-maze-modal { color-scheme: dark; }

      .tt-m-header {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        padding: 12px 16px;
        background: var(--tt-header-bg);
        border-bottom: 2px solid var(--tt-header-border);
      }
      .tt-m-title {
        font-family: var(--tt-display-font);
        font-size: 17px; font-weight: 800; color: var(--tt-title-text); letter-spacing: 0.3px;
      }
      .tt-m-close {
        width: 30px; height: 30px; padding: 0; border-radius: 6px;
        display: inline-flex; align-items: center; justify-content: center;
        font-size: 16px; line-height: 1;
      }
      .tt-m-tabs {
        display: flex; gap: 8px; padding: 10px 16px; flex-wrap: wrap;
        background: var(--tt-tabs-bg); border-bottom: 2px solid var(--tt-tabs-border);
      }
      .tt-m-tab {
        padding: 7px 14px; border-radius: 7px; cursor: pointer;
        background: var(--tt-tab-bg); border: 2px solid var(--tt-tab-border); color: var(--tt-tab-text);
        font-family: var(--tt-ui-font);
        font-size: 13px; font-weight: 800; white-space: nowrap;
        box-shadow: 0 2px 0 rgba(0, 0, 0, 0.1);
      }
      .tt-m-tab:hover { filter: brightness(1.06); }
      .tt-m-tab.active {
        background: linear-gradient(180deg, #3a96ec 0%, #1c72c9 100%);
        border-color: #155aa1; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.3);
        box-shadow: 0 2px 0 #11477f;
      }
      .tt-m-body {
        padding: 14px 16px; overflow-y: auto; flex: 1;
        display: flex; flex-direction: column; gap: 10px;
      }
      .tt-m-footer {
        display: flex; align-items: center; justify-content: space-between;
        padding: 8px 16px;
        background: var(--tt-tabs-bg); border-top: 2px solid var(--tt-tabs-border);
        font-size: 12px; color: var(--tt-muted); font-weight: 700;
      }
      .tt-m-credit a { color: var(--tt-link); text-decoration: none; font-weight: 800; }
      .tt-m-credit a:hover { text-decoration: underline; }

      .tt-m-card {
        display: flex; gap: 14px; align-items: center; padding: 10px;
        background: var(--tt-card-bg); border: 2px solid var(--tt-card-border); border-radius: 9px;
        box-shadow: var(--tt-card-shadow);
      }
      .tt-m-card[hidden] { display: none; }
      .tt-m-group-card {
        display: flex; flex-direction: column; gap: 8px; padding: 12px;
        background: var(--tt-card-bg); border: 2px solid var(--tt-card-border); border-radius: 9px;
        box-shadow: var(--tt-card-shadow);
      }
      .tt-m-group-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      }
      .tt-m-badge {
        display: inline-block; padding: 2px 8px; border-radius: 99px;
        font-size: 11px; font-weight: 800;
        background: var(--tt-badge-bg); color: var(--tt-badge-text); border: 1px solid var(--tt-badge-border);
      }
      .tt-m-badge-empty {
        background: var(--tt-badge-empty-bg); color: var(--tt-badge-empty-text); border-color: var(--tt-badge-empty-border);
      }
      .tt-m-thumbs-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .tt-m-more-pill {
        padding: 6px 10px; border-radius: 7px; font-size: 12px; font-weight: 800;
        background: var(--tt-pill-bg); color: var(--tt-pill-text); border: 1.5px solid var(--tt-card-border);
      }

      /* Quick slot-selector chips inside Library */
      .tt-slot-strip {
        display: flex; gap: 6px; flex-wrap: wrap; align-items: center;
        padding: 8px 10px; border-radius: 9px;
        background: var(--tt-card-bg); border: 2px solid var(--tt-card-border);
      }
      .tt-slot-chip {
        padding: 4px 10px; border-radius: 6px; cursor: pointer;
        font-family: var(--tt-ui-font); font-size: 11.5px; font-weight: 800;
        background: var(--tt-btn-grey-bg); border: 2px solid var(--tt-btn-grey-border);
        color: var(--tt-btn-grey-text); box-shadow: 0 1px 0 var(--tt-btn-grey-lip);
        max-width: 175px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .tt-slot-chip:hover { filter: brightness(1.06); }
      .tt-slot-chip.active {
        background: linear-gradient(180deg, #3a96ec 0%, #1c72c9 100%);
        border-color: #155aa1; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.3);
        box-shadow: 0 1px 0 #11477f;
      }

      /* Search / sort / filter bar inside Library */
      .tt-filter-bar {
        display: flex; gap: 7px; flex-wrap: wrap; align-items: center;
      }
      .tt-filter-bar .tt-m-input { flex: 2; min-width: 160px; }
      .tt-filter-bar .tt-m-select { flex: 1; min-width: 125px; }

      /* Official TankTrouble-styled Auto-Rotate card at top of My Library */
      .tt-rot-card {
        display: flex; flex-direction: column; gap: 9px; padding: 11px 12px;
        background: var(--tt-rot-bg); border: 2px solid var(--tt-rot-border); border-radius: 9px;
        box-shadow: var(--tt-card-shadow);
      }
      .tt-rot-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      }
      .tt-rot-title-wrap { display: flex; align-items: center; gap: 8px; }
      .tt-rot-led {
        display: inline-flex; align-items: center; gap: 5px;
        padding: 2px 8px; border-radius: 99px; font-size: 11px; font-weight: 800;
        background: var(--tt-pill-bg); color: var(--tt-pill-text); border: 1.5px solid var(--tt-card-border);
      }
      .tt-rot-led.on {
        background: #208c3d; color: #ffffff; border-color: #176c2e;
      }
      .tt-rot-pool { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .tt-rot-check {
        display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px;
        border-radius: 6px; border: 1.5px solid var(--tt-card-border); background: var(--tt-card-bg);
        font-size: 11.5px; font-weight: 700; color: var(--tt-text); cursor: pointer;
      }
      .tt-rot-status { font-size: 12px; font-weight: 700; color: var(--tt-muted); }

      .tt-m-picker-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
        gap: 8px; max-height: 245px; overflow-y: auto; padding: 4px 2px;
      }
      .tt-m-pick-item {
        display: flex; gap: 8px; align-items: center; padding: 7px;
        background: var(--tt-card-bg); border: 2px solid var(--tt-card-border); border-radius: 8px;
        cursor: pointer; user-select: none; position: relative;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .tt-m-pick-item:hover { border-color: var(--tt-pick-hover); }
      .tt-m-pick-item.selected {
        border-color: var(--tt-pick-sel-border); background: var(--tt-pick-sel-bg);
      }
      .tt-m-order-pill {
        position: absolute; top: 4px; right: 5px;
        min-width: 20px; height: 20px; padding: 0 5px; border-radius: 99px;
        background: #1c72c9; color: #ffffff; font-size: 11px; font-weight: 800;
        display: inline-flex; align-items: center; justify-content: center;
      }
      .tt-m-preview-wrap {
        flex-shrink: 0; border-radius: 7px;
        background: var(--tt-preview-bg); border: 1.5px solid var(--tt-preview-border);
        display: flex; align-items: center; justify-content: center; overflow: hidden;
      }
      .tt-m-info { flex: 1; min-width: 0; }
      .tt-m-name {
        font-family: var(--tt-ui-font);
        font-size: 15px; font-weight: 800; color: var(--tt-text);
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .tt-m-meta { font-size: 12px; color: var(--tt-muted); margin-top: 2px; font-weight: 600; }
      .tt-m-actions { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
      .tt-muted-label { font-size: 12px; font-weight: 700; color: var(--tt-muted); }
      .tt-preview-text { font-size: 13px; color: var(--tt-text); line-height: 1.5; font-weight: 700; white-space: pre-line; }
      .tt-err-text { font-size: 12px; font-weight: 700; color: #e53935; display: none; }

      .tt-m-input, .tt-m-select, .tt-m-textarea {
        width: 100%; box-sizing: border-box;
        background: var(--tt-input-bg); color: var(--tt-text);
        border: 2px solid var(--tt-input-border); border-radius: 7px;
        padding: 7px 10px; font-size: 13px; font-weight: 600; font-family: var(--tt-body-font);
      }
      .tt-m-input:focus, .tt-m-select:focus, .tt-m-textarea:focus {
        outline: none; border-color: #1c72c9;
      }
      .tt-m-textarea {
        min-height: 92px; font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; resize: vertical;
      }
      .tt-m-note {
        padding: 12px; background: var(--tt-card-bg); border: 2px dashed var(--tt-input-border);
        border-radius: 8px; font-size: 13px; color: var(--tt-muted); text-align: center;
      }
      #tt-maze-toast {
        position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%);
        z-index: 100000; padding: 9px 16px; border-radius: 8px; color: #fff;
        background: #2e7d32; border: 2px solid #1b5e20;
        font: 700 13px var(--tt-body-font);
        opacity: 0; pointer-events: none; transition: opacity 0.2s ease;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.4);
      }
      #tt-maze-toast.is-err { background: #d32f2f; border-color: #9a1b1b; }

      /* TankTrouble-styled Language Dropdown Menu */
      #tt-lang-menu {
        position: fixed; z-index: 100020; display: none;
        flex-direction: column; gap: 4px;
        min-width: 152px; padding: 6px; border-radius: 9px;
        background: var(--tt-modal-bg);
        border: 3px solid var(--tt-modal-border);
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45);
        font-family: var(--tt-ui-font);
      }
      .tt-lang-opt {
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        width: 100%; box-sizing: border-box;
        padding: 7px 10px; border-radius: 6px; cursor: pointer;
        background: var(--tt-card-bg); border: 2px solid var(--tt-card-border);
        color: var(--tt-text); font-family: var(--tt-ui-font);
        font-size: 12.5px; font-weight: 800; text-align: left;
        transition: filter 0.1s ease, border-color 0.1s ease;
      }
      .tt-lang-opt:hover { border-color: var(--tt-pick-hover); filter: brightness(1.05); }
      .tt-lang-opt.active {
        background: linear-gradient(180deg, #3a96ec 0%, #1c72c9 100%);
        border-color: #155aa1; color: #ffffff;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.3);
      }
      .tt-lang-opt-code {
        font-size: 11px; opacity: 0.78; font-weight: 800;
      }

      /* TankTrouble-styled Custom Dialog (Rename / Confirm) */
      #tt-maze-toast { z-index: 100040; }
      #tt-dialog-backdrop {
        position: fixed; inset: 0; z-index: 100030;
        background: var(--tt-backdrop);
        display: flex; align-items: center; justify-content: center;
        font-family: var(--tt-body-font); color: var(--tt-text);
      }
      #tt-dialog-backdrop button {
        margin: 0; line-height: 1.2; text-transform: none; letter-spacing: 0.2px;
      }
      #tt-dialog-box {
        width: min(410px, 90vw);
        background: var(--tt-modal-bg); border: 4px solid var(--tt-modal-border);
        border-radius: 12px; overflow: hidden;
        box-shadow: 0 18px 50px rgba(0, 0, 0, 0.58);
      }
      .tt-dialog-body {
        padding: 14px 16px; display: flex; flex-direction: column; gap: 12px;
      }
      .tt-dialog-msg {
        font-size: 13px; line-height: 1.5; font-weight: 700; color: var(--tt-text);
      }
      .tt-dialog-actions {
        display: flex; justify-content: flex-end; gap: 8px;
      }

      /* Brief auto-dismissing Library-Edit notice (shown once, then fades out) */
      #tt-edit-banner {
        position: fixed; top: 44px; left: 50%; transform: translateX(-50%);
        z-index: 99997; display: none;
        padding: 4px 12px; border-radius: 7px;
        background: linear-gradient(180deg, #34b857 0%, #208c3d 100%);
        border: 2px solid #176c2e; color: #ffffff;
        font-family: var(--tt-ui-font); font-size: 11.5px; font-weight: 800;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.3);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.38);
        white-space: nowrap; pointer-events: none;
        opacity: 0; transition: opacity 0.25s ease;
      }

      /* Single Ultra-Compact Top Bar inside Native Editor (replaces main bar while editing) */
      #tt-editor-tools {
        position: fixed; top: 4px; left: 50%; transform: translateX(-50%);
        z-index: 99998; display: none; gap: 5px; align-items: center;
        flex-wrap: nowrap; white-space: nowrap;
        padding: 3px 7px; border-radius: 8px;
        background: var(--tt-bar-bg);
        border: 2px solid var(--tt-bar-border);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.38);
        font-family: var(--tt-display-font);
      }
      #tt-editor-tools .tt-btn-sm {
        padding: 3px 8px;
        font-size: 11.5px;
      }
      .tt-color-sec-head {
        display: flex; align-items: center; justify-content: space-between; gap: 8px;
      }
      .tt-auto-pill {
        display: inline-block; padding: 1px 6px; border-radius: 99px;
        font-size: 10px; font-weight: 800; letter-spacing: 0.4px;
        background: #208c3d; color: #ffffff; border: 1px solid #176c2e;
      }

      /* Favorites Star Toggle on Library Cards */
      .tt-card-title-row {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
      }
      .tt-fav-btn {
        flex-shrink: 0; cursor: pointer;
        width: 26px; height: 26px; padding: 0; border-radius: 6px;
        background: var(--tt-btn-grey-bg); border: 1.5px solid var(--tt-btn-grey-border);
        color: var(--tt-muted); font-size: 15px; line-height: 1;
        display: inline-flex; align-items: center; justify-content: center;
        transition: transform 0.08s ease, color 0.12s ease, border-color 0.12s ease;
      }
      .tt-fav-btn:hover { transform: scale(1.08); border-color: #f5a623; }
      .tt-fav-btn.is-fav {
        color: #f5a623;
        border-color: #e69514;
        background: linear-gradient(180deg, #fff9e6 0%, #fde8a6 100%);
      }
      html[data-tt-maze-theme='dark'] .tt-fav-btn.is-fav {
        background: linear-gradient(180deg, #4b3d17 0%, #3a2e10 100%);
      }

      /* Auto-Rotate Tank-Count Filter */
      .tt-rot-select {
        padding: 4px 8px; border-radius: 6px;
        background: var(--tt-input-bg); color: var(--tt-text);
        border: 1.5px solid var(--tt-input-border);
        font-size: 11.5px; font-weight: 700; font-family: var(--tt-body-font);
        cursor: pointer;
      }
      .tt-rot-ready {
        font-size: 11px; font-weight: 800; color: var(--tt-muted);
      }

      /* Color Swap Dialog */
      #tt-color-backdrop {
        position: fixed; inset: 0; z-index: 100032;
        background: var(--tt-backdrop);
        display: flex; align-items: center; justify-content: center;
        font-family: var(--tt-body-font); color: var(--tt-text);
      }
      #tt-color-box {
        width: min(520px, 94vw); max-height: 88vh; overflow-y: auto;
        background: var(--tt-modal-bg); border: 4px solid var(--tt-modal-border);
        border-radius: 12px; box-shadow: 0 18px 50px rgba(0, 0, 0, 0.58);
        display: flex; flex-direction: column;
      }
      .tt-color-body {
        padding: 14px 16px; display: flex; flex-direction: column; gap: 11px;
      }
      .tt-color-preview-row {
        display: flex; gap: 12px; align-items: center; flex-wrap: wrap; justify-content: center;
      }
      .tt-swatch-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(26px, 1fr)); gap: 5px;
      }
      .tt-swatch {
        width: 26px; height: 26px; border-radius: 6px; cursor: pointer;
        border: 2px solid rgba(0, 0, 0, 0.25); padding: 0;
        transition: transform 0.08s ease;
      }
      .tt-swatch:hover { transform: scale(1.12); }
      .tt-swatch.active {
        border: 3px solid #1c72c9; box-shadow: 0 0 0 2px #ffffff inset;
      }
      .tt-swatch-keep {
        width: auto; padding: 0 8px; font-size: 11px; font-weight: 800;
        background: var(--tt-btn-grey-bg); color: var(--tt-btn-grey-text);
        border: 2px solid var(--tt-btn-grey-border);
      }
      .tt-color-quick-row {
        display: flex; gap: 6px; flex-wrap: wrap; justify-content: center;
      }

      /* Bulk Import Drag-and-Drop Zone */
      .tt-dropzone {
        border: 2.5px dashed var(--tt-input-border); border-radius: 10px;
        background: var(--tt-card-bg); padding: 12px 14px;
        display: flex; flex-direction: column; align-items: center; gap: 6px;
        text-align: center; cursor: pointer;
        transition: border-color 0.12s ease, background 0.12s ease;
      }
      .tt-dropzone.is-drag {
        border-color: #1c72c9; background: var(--tt-pick-sel-bg);
      }
      .tt-bulk-grid {
        display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
        gap: 7px; max-height: 220px; overflow-y: auto; padding: 2px;
      }
      .tt-bulk-item {
        display: flex; gap: 8px; align-items: center; padding: 6px;
        background: var(--tt-card-bg); border: 1.5px solid var(--tt-card-border); border-radius: 8px;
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
    updateEditorToolbar();
    state.editingGroup = null;
    state.viewingGroupId = null;
    state.groupPickIds = [];
    state.sessionLoadedIds.clear();
    state.libTargetSlot = getDefaultTargetValue();
    backdropEl.style.display = 'flex';
    ensureSpritesLoaded();
    detectSlotLimit();
    updateStaticLabels();
    applyTheme();
    renderBody();
  }

  function closeLangMenu() {
    if (langMenuEl) langMenuEl.style.display = 'none';
    if (barLangBtn) barLangBtn.setAttribute('aria-expanded', 'false');
    if (modalLangBtn) modalLangBtn.setAttribute('aria-expanded', 'false');
    langMenuAnchor = null;
  }

  function openLangMenu(anchorBtn) {
    if (!langMenuEl || !anchorBtn) return;
    if (langMenuAnchor === anchorBtn && langMenuEl.style.display === 'flex') {
      closeLangMenu();
      return;
    }

    langMenuEl.replaceChildren();
    for (const opt of LANG_OPTIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tt-lang-opt' + (state.lang === opt.code ? ' active' : '');
      btn.setAttribute('role', 'menuitemradio');
      btn.setAttribute('aria-checked', String(state.lang === opt.code));

      const nameSpan = document.createElement('span');
      nameSpan.textContent = opt.label;
      const rightSpan = document.createElement('span');
      rightSpan.className = 'tt-lang-opt-code';
      rightSpan.textContent = state.lang === opt.code ? '✓' : opt.short;

      btn.append(nameSpan, rightSpan);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        setLang(opt.code);
      });
      langMenuEl.appendChild(btn);
    }

    langMenuEl.style.visibility = 'hidden';
    langMenuEl.style.display = 'flex';

    const rect = anchorBtn.getBoundingClientRect();
    const menuW = langMenuEl.offsetWidth || 156;
    const menuH = langMenuEl.offsetHeight || 160;
    let left = rect.right - menuW;
    if (left < 8) left = Math.max(8, rect.left);
    if (left + menuW > window.innerWidth - 8) left = window.innerWidth - menuW - 8;
    let top = rect.bottom + 6;
    if (top + menuH > window.innerHeight - 8) top = Math.max(8, rect.top - menuH - 6);

    langMenuEl.style.left = `${Math.round(left)}px`;
    langMenuEl.style.top = `${Math.round(top)}px`;
    langMenuEl.style.visibility = 'visible';

    if (barLangBtn) barLangBtn.setAttribute('aria-expanded', String(anchorBtn === barLangBtn));
    if (modalLangBtn) modalLangBtn.setAttribute('aria-expanded', String(anchorBtn === modalLangBtn));
    langMenuAnchor = anchorBtn;
  }

  function closeActiveDialog() {
    if (typeof activeDialogCancel === 'function') {
      const fn = activeDialogCancel;
      activeDialogCancel = null;
      fn();
    }
  }

  function showDialog({
    title,
    message = '',
    inputValue = null,
    maxLength = MAX_NAME_LENGTH,
    confirmText,
    confirmVariant = 'blue',
  }) {
    closeActiveDialog();
    return new Promise((resolve) => {
      closeLangMenu();
      const overlay = document.createElement('div');
      overlay.id = 'tt-dialog-backdrop';

      const box = document.createElement('div');
      box.id = 'tt-dialog-box';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');

      const head = document.createElement('div');
      head.className = 'tt-m-header';
      const titleNode = document.createElement('div');
      titleNode.className = 'tt-m-title';
      titleNode.style.fontSize = '15px';
      titleNode.textContent = title;
      head.appendChild(titleNode);

      const body = document.createElement('div');
      body.className = 'tt-dialog-body';

      if (message) {
        const msgEl = document.createElement('div');
        msgEl.className = 'tt-dialog-msg';
        msgEl.textContent = message;
        body.appendChild(msgEl);
      }

      let inputEl = null;
      if (inputValue !== null) {
        inputEl = document.createElement('input');
        inputEl.className = 'tt-m-input';
        inputEl.value = inputValue;
        if (typeof maxLength === 'number' && maxLength > 0) inputEl.maxLength = maxLength;
        inputEl.placeholder = t('namePlaceholder');
        body.appendChild(inputEl);
      }

      const actions = document.createElement('div');
      actions.className = 'tt-dialog-actions';

      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        activeDialogCancel = null;
        document.removeEventListener('keydown', onKey, true);
        overlay.remove();
        resolve(val);
      };

      activeDialogCancel = () => done(inputEl ? null : false);

      const onKey = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopImmediatePropagation();
          done(inputEl ? null : false);
        } else if (e.key === 'Enter' && inputEl) {
          e.preventDefault();
          e.stopImmediatePropagation();
          done(inputEl.value);
        }
      };

      actions.appendChild(makeBtn(t('cancelBtn'), 'grey', () => done(inputEl ? null : false), true));
      actions.appendChild(makeBtn(confirmText, confirmVariant, () => done(inputEl ? inputEl.value : true), true));

      body.appendChild(actions);
      box.append(head, body);
      overlay.appendChild(box);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) done(inputEl ? null : false);
      });

      document.body.appendChild(overlay);
      document.addEventListener('keydown', onKey, true);

      if (inputEl) {
        inputEl.focus();
        inputEl.select();
      }
    });
  }

  function closeColorDialog() {
    if (typeof activeColorClose === 'function') {
      const fn = activeColorClose;
      activeColorClose = null;
      fn();
    }
  }

  function openColorSwapDialog(name, initialData, onApply) {
    closeColorDialog();
    closeLangMenu();
    const baseData = normalizeMazeData(initialData);
    let workingBase = normalizeMazeData(initialData);
    let workingData = normalizeMazeData(initialData);
    let selFloor = null;
    let selWall = null;

    const overlay = document.createElement('div');
    overlay.id = 'tt-color-backdrop';

    const box = document.createElement('div');
    box.id = 'tt-color-box';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');

    const head = document.createElement('div');
    head.className = 'tt-m-header';
    const titleNode = document.createElement('div');
    titleNode.className = 'tt-m-title';
    titleNode.style.fontSize = '15px';
    titleNode.textContent = `${t('colorsTitle')} — ${name || t('unnamed')}`;
    const closeX = makeBtn('✕', 'red', () => cleanup());
    closeX.classList.add('tt-m-close');
    head.append(titleNode, closeX);

    const body = document.createElement('div');
    body.className = 'tt-color-body';

    const previewRow = document.createElement('div');
    previewRow.className = 'tt-color-preview-row';

    const floorHead = document.createElement('div');
    floorHead.className = 'tt-color-sec-head';
    const floorLbl = document.createElement('div');
    floorLbl.className = 'tt-muted-label';
    floorLbl.textContent = t('colorFloorLabel');
    const floorKeepBtn = document.createElement('button');
    floorKeepBtn.type = 'button';
    floorKeepBtn.className = 'tt-slot-chip active';
    floorKeepBtn.textContent = t('colorKeep');
    floorHead.append(floorLbl, floorKeepBtn);
    const floorGrid = document.createElement('div');
    floorGrid.className = 'tt-swatch-grid';

    const wallHead = document.createElement('div');
    wallHead.className = 'tt-color-sec-head';
    const wallLbl = document.createElement('div');
    wallLbl.className = 'tt-muted-label';
    wallLbl.textContent = t('colorWallLabel');
    const wallKeepBtn = document.createElement('button');
    wallKeepBtn.type = 'button';
    wallKeepBtn.className = 'tt-slot-chip active';
    wallKeepBtn.textContent = t('colorKeep');
    wallHead.append(wallLbl, wallKeepBtn);
    const wallGrid = document.createElement('div');
    wallGrid.className = 'tt-swatch-grid';

    const refreshPreview = () => {
      previewRow.replaceChildren(createPreviewCanvas(workingData, 240, 148));
    };

    const syncSwatchHighlights = () => {
      floorKeepBtn.classList.toggle('active', selFloor === null);
      wallKeepBtn.classList.toggle('active', selWall === null);
      floorGrid.querySelectorAll('.tt-swatch').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.cid) === selFloor);
      });
      wallGrid.querySelectorAll('.tt-swatch').forEach((b) => {
        b.classList.toggle('active', Number(b.dataset.cid) === selWall);
      });
    };

    const rebuildFromSelection = () => {
      workingData = recolorMaze(workingBase, { floorId: selFloor, wallId: selWall });
      refreshPreview();
      syncSwatchHighlights();
    };

    floorKeepBtn.addEventListener('click', () => { selFloor = null; rebuildFromSelection(); });
    wallKeepBtn.addEventListener('click', () => { selWall = null; rebuildFromSelection(); });

    const populateSwatches = (gridEl, isFloor) => {
      for (let id = 1; id <= TT_COLOURS.length; id++) {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = 'tt-swatch';
        sw.dataset.cid = String(id);
        // Exact official TankTrouble spray-can colour (matches the 20 in-game cans 1:1)
        sw.style.background = getBaseColourCss(id);
        sw.title = `#${id}`;
        sw.addEventListener('click', () => {
          if (isFloor) selFloor = (selFloor === id ? null : id);
          else selWall = (selWall === id ? null : id);
          rebuildFromSelection();
        });
        gridEl.appendChild(sw);
      }
    };

    populateSwatches(floorGrid, true);
    populateSwatches(wallGrid, false);

    const quickRow = document.createElement('div');
    quickRow.className = 'tt-color-quick-row';
    quickRow.appendChild(makeBtn(t('colorShuffleBtn'), 'blue', () => {
      selFloor = null; selWall = null;
      workingBase = recolorMaze(workingData, { shufflePalette: true });
      workingData = normalizeMazeData(workingBase);
      refreshPreview();
      syncSwatchHighlights();
    }, true));
    quickRow.appendChild(makeBtn(t('colorRandomBtn'), 'grey', () => {
      const f = 1 + Math.floor(Math.random() * TT_COLOURS.length);
      let w = 1 + Math.floor(Math.random() * TT_COLOURS.length);
      if (w === f) w = (w % TT_COLOURS.length) + 1;
      selFloor = f; selWall = w;
      rebuildFromSelection();
    }, true));
    quickRow.appendChild(makeBtn(t('colorSwapFWBtn'), 'grey', () => {
      selFloor = null; selWall = null;
      workingBase = recolorMaze(workingData, { swapFloorWall: true });
      workingData = normalizeMazeData(workingBase);
      refreshPreview();
      syncSwatchHighlights();
    }, true));
    quickRow.appendChild(makeBtn(t('colorResetBtn'), 'grey', () => {
      selFloor = null; selWall = null;
      workingBase = normalizeMazeData(baseData);
      workingData = normalizeMazeData(baseData);
      refreshPreview();
      syncSwatchHighlights();
    }, true));

    const actions = document.createElement('div');
    actions.className = 'tt-dialog-actions';
    actions.appendChild(makeBtn(t('cancelBtn'), 'grey', () => cleanup(), true));
    actions.appendChild(makeBtn(t('colorApplyBtn'), 'green', () => {
      const result = normalizeMazeData(workingData);
      cleanup();
      if (typeof onApply === 'function') onApply(result);
    }, true));

    body.append(previewRow, quickRow, floorHead, floorGrid, wallHead, wallGrid, actions);
    box.append(head, body);
    overlay.appendChild(box);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) cleanup();
    });

    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        cleanup();
      }
    };

    const cleanup = () => {
      activeColorClose = null;
      document.removeEventListener('keydown', onKey, true);
      overlay.remove();
    };

    activeColorClose = cleanup;
    document.body.appendChild(overlay);
    document.addEventListener('keydown', onKey, true);
    refreshPreview();
  }

  function closeModal() {
    if (state.isBusy) return;
    closeLangMenu();
    closeActiveDialog();
    closeColorDialog();
    state.modalOpen = false;
    state.editingGroup = null;
    state.viewingGroupId = null;
    state.groupPickIds = [];
    state.sessionLoadedIds.clear();
    if (backdropEl) backdropEl.style.display = 'none';
    updateEditorToolbar();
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
    barThemeBtn = makeBtn('', 'grey', toggleTheme);
    barLangBtn = makeBtn(`${t('langBtn')} ▾`, 'grey', (e) => {
      e.stopPropagation();
      openLangMenu(barLangBtn);
    });
    barLangBtn.setAttribute('aria-haspopup', 'menu');
    barLangBtn.setAttribute('aria-expanded', 'false');

    barEl.append(barExpBtn, barImpBtn, barLibBtn, barGrpBtn, barThemeBtn, barLangBtn);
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
    hRight.style.cssText = 'display:flex;gap:7px;align-items:center;';
    modalThemeBtn = makeBtn('', 'grey', toggleTheme, true);
    modalLangBtn = makeBtn(`${t('langBtn')} ▾`, 'grey', (e) => {
      e.stopPropagation();
      openLangMenu(modalLangBtn);
    }, true);
    modalLangBtn.setAttribute('aria-haspopup', 'menu');
    modalLangBtn.setAttribute('aria-expanded', 'false');
    refreshBtn = makeBtn(t('refresh'), 'grey', () => {
      refreshGameMazes(false);
      refreshMazeCreatorInPlace();
    }, true);

    const closeBtn = makeBtn('✕', 'red', closeModal);
    closeBtn.classList.add('tt-m-close');
    hRight.append(modalThemeBtn, modalLangBtn, refreshBtn, closeBtn);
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

    langMenuEl = document.createElement('div');
    langMenuEl.id = 'tt-lang-menu';
    langMenuEl.setAttribute('role', 'menu');
    document.body.appendChild(langMenuEl);

    editorBarEl = document.createElement('div');
    editorBarEl.id = 'tt-editor-tools';

    edRandomBtn = makeBtn(t('edRandom'), 'green', () => {
      randomizeMazeInEditor();
    }, true);
    edMirrorLRBtn = makeBtn(t('edMirrorLR'), 'blue', () => {
      applyTransformInEditor(mirrorMazeHorizontal, (d, doubled) =>
        doubled
          ? t('toastMirroredDoubledLR', `${d.tiles.length}×${d.tiles[0].length}`, d.tankSpawns.length)
          : t('toastMirroredLR', d.tankSpawns.length)
      );
    }, true);
    edMirrorTBBtn = makeBtn(t('edMirrorTB'), 'blue', () => {
      applyTransformInEditor(mirrorMazeVertical, (d, doubled) =>
        doubled
          ? t('toastMirroredDoubledTB', `${d.tiles.length}×${d.tiles[0].length}`, d.tankSpawns.length)
          : t('toastMirroredTB', d.tankSpawns.length)
      );
    }, true);
    edRotateBtn = makeBtn(t('edRotate90'), 'grey', () => {
      applyTransformInEditor(rotateMaze90CW, () => t('toastRotated90'));
    }, true);
    edColorsBtn = makeBtn(t('edColors'), 'green', () => {
      const overlay = getMazeCreatorOverlay();
      if (!overlay || !overlay.showing || !overlay.model?.toData) {
        toast(t('errEditorUnavailable'), true);
        return;
      }
      const curData = overlay.model.toData();
      if (!hasAnyMazeTile(curData)) {
        toast(t('errEmptyTransform'), true);
        return;
      }
      const curName = (overlay.nameInput?.val?.() || state.activeEditorMazeMeta?.name || t('unnamed'));
      openColorSwapDialog(curName, curData, (nextData) => {
        applyTransformInEditor(() => nextData, () => t('toastColorsApplied'));
      });
    }, true);
    edLibBtn = makeBtn(t('edLibraryBtn'), 'grey', () => openModal('library'), true);

    editorBarEl.append(edRandomBtn, edMirrorLRBtn, edMirrorTBBtn, edRotateBtn, edColorsBtn, edLibBtn);
    document.body.appendChild(editorBarEl);

    editBannerEl = document.createElement('div');
    editBannerEl.id = 'tt-edit-banner';
    document.body.appendChild(editBannerEl);

    toastEl = document.createElement('div');
    toastEl.id = 'tt-maze-toast';
    document.body.appendChild(toastEl);

    applyTheme();
    updateStaticLabels();

    let syncTimer = null;
    const scheduleSync = () => {
      if (syncTimer !== null) return;
      syncTimer = setTimeout(() => {
        syncTimer = null;
        syncVisibility();
      }, 100);
    };

    const obs = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i++) {
        const tgt = mutations[i].target;
        const el = tgt && tgt.nodeType === 1 ? tgt : tgt?.parentElement;
        if (el && isInsideIgnoredArea(el)) continue;
        scheduleSync();
        return;
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    setInterval(syncVisibility, 500);

    document.addEventListener('click', (e) => {
      if (!langMenuAnchor) return;
      if (langMenuEl && langMenuEl.contains(e.target)) return;
      if (e.target === barLangBtn || e.target === modalLangBtn) return;
      closeLangMenu();
    });
    window.addEventListener('resize', closeLangMenu);
    window.addEventListener('scroll', closeLangMenu, true);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (langMenuAnchor) { closeLangMenu(); return; }
        if (state.modalOpen) closeModal();
      }
    });
  }

  function renderBody() {
    if (!bodyEl) return;
    Object.entries(tabBtns).forEach(([k, btn]) => {
      btn.classList.toggle('active', k === state.activeTab);
    });
    const prevScroll = bodyEl.scrollTop;
    bodyEl.replaceChildren();

    if (state.activeTab === 'game') renderGameTab();
    else if (state.activeTab === 'library') renderLibraryTab();
    else if (state.activeTab === 'groups') renderGroupsTab();
    else renderImportTab();

    bodyEl.scrollTop = prevScroll;
  }

  async function runClearAllInGame(triggerBtn) {
    if (state.isBusy) return;
    if (!(await showDialog({ title: t('clearAllBtn'), message: t('confirmClearAll'), confirmText: t('clearAllBtn'), confirmVariant: 'red' }))) return;
    state.isBusy = true;
    const origText = triggerBtn.textContent;
    triggerBtn.disabled = true;
    try {
      await applyMapGroup([], (msg) => { triggerBtn.textContent = msg; });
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
    countTxt.className = 'tt-muted-label';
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

      actions.appendChild(makeBtn(t('pngShort'), 'grey', () => {
        downloadMazePng(m.name || 'maze', m.data);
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

  function getFilteredLibrary(lib, groups) {
    let items;
    if (state.libraryGroup === '__FAV__') {
      items = lib.filter((item) => !!item.favorite);
    } else {
      const group = groups.find((g) => g.id === state.libraryGroup);
      items = group ? lib.filter((item) => (group.mazeIds || []).includes(item.id)) : [...lib];
    }
    return items.sort((a, b) => {
      const favDiff = (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0);
      if (favDiff !== 0) return favDiff;
      return state.librarySort === 'name'
        ? (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })
        : (Date.parse(b.savedAt) || 0) - (Date.parse(a.savedAt) || 0);
    });
  }

  function renderLibraryTab() {
    const lib = loadLibrary();
    const groups = loadGroups();
    const canAppend = hasFreeSlot();

    // Round Auto-Rotate pinned at the top of My Library whenever library has mazes
    if (lib.length) {
      bodyEl.appendChild(renderAutoRotateCard(groups, lib));
    }

    // Ensure target slot is valid
    const validTargets = new Set(state.gameMazes.map((m) => String(m.mazeId)));
    if (canAppend || !state.gameMazes.length) validTargets.add('__NEW__');
    if (!state.libTargetSlot || !validTargets.has(state.libTargetSlot)) {
      state.libTargetSlot = getDefaultTargetValue();
    }

    // Compact TankTrouble-style target slot chip bar + backup buttons
    const slotStrip = document.createElement('div');
    slotStrip.className = 'tt-slot-strip';

    const lbl = document.createElement('span');
    lbl.className = 'tt-muted-label';
    lbl.textContent = t('replaceInGame');
    slotStrip.appendChild(lbl);

    const addSlotChip = (val, text) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'tt-slot-chip' + (state.libTargetSlot === val ? ' active' : '');
      chip.textContent = text;
      chip.title = text;
      chip.addEventListener('click', () => {
        state.libTargetSlot = val;
        renderBody();
      });
      slotStrip.appendChild(chip);
    };

    if (canAppend) addSlotChip('__NEW__', t('slotFreeChip'));
    state.gameMazes.forEach((m, i) => {
      addSlotChip(String(m.mazeId), t('slotChip', i + 1, m.name || t('unnamed')));
    });

    const spacer = document.createElement('span');
    spacer.style.flex = '1';
    slotStrip.appendChild(spacer);

    slotStrip.appendChild(makeBtn(t('newMazeBtn'), 'green', () => {
      if (state.isBusy) return;
      createNewLibraryMazeInEditor();
    }, true));

    slotStrip.appendChild(makeBtn(t('randomMazeBtn'), 'blue', () => {
      if (state.isBusy) return;
      createRandomLibraryMazeInEditor();
    }, true));

    slotStrip.appendChild(makeBtn(t('exportAll'), 'grey', () => {
      downloadJson(`tt-maze-library-${Date.now()}.json`, {
        ttVaultFormat: 2,
        mazes: loadLibrary(),
        groups: loadGroups(),
      });
      toast(t('toastLibExported'));
    }, true));

    slotStrip.appendChild(makeBtn(t('restoreFile'), 'grey', () => {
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

    bodyEl.appendChild(slotStrip);

    if (!lib.length) {
      const n = document.createElement('div');
      n.className = 'tt-m-note';
      n.textContent = t('libEmpty');
      bodyEl.appendChild(n);
      return;
    }

    // Search + Sort + Group filter bar
    const filterBar = document.createElement('div');
    filterBar.className = 'tt-filter-bar';

    const search = document.createElement('input');
    search.type = 'search';
    search.className = 'tt-m-input tt-lib-search';
    search.placeholder = t('searchPlaceholder');
    search.value = state.librarySearch;

    const sortSel = document.createElement('select');
    sortSel.className = 'tt-m-select';
    [
      ['recent', t('sortRecent')],
      ['name', t('sortName')],
    ].forEach(([val, label]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = label;
      sortSel.appendChild(opt);
    });
    sortSel.value = state.librarySort;
    sortSel.addEventListener('change', () => {
      state.librarySort = sortSel.value;
      renderBody();
    });

    const grpSel = document.createElement('select');
    grpSel.className = 'tt-m-select';
    const allOpt = document.createElement('option');
    allOpt.value = '';
    allOpt.textContent = t('allGroupsOpt');
    grpSel.appendChild(allOpt);
    const favCount = lib.filter((m) => !!m.favorite).length;
    const favOpt = document.createElement('option');
    favOpt.value = '__FAV__';
    favOpt.textContent = t('favOnlyOpt', favCount);
    grpSel.appendChild(favOpt);
    groups.forEach((g) => {
      const opt = document.createElement('option');
      opt.value = g.id;
      opt.textContent = g.name || t('unnamed');
      grpSel.appendChild(opt);
    });
    if (state.libraryGroup !== '__FAV__' && !groups.some((g) => g.id === state.libraryGroup)) state.libraryGroup = '';
    grpSel.value = state.libraryGroup;
    grpSel.addEventListener('change', () => {
      state.libraryGroup = grpSel.value;
      renderBody();
    });

    filterBar.append(search, sortSel, grpSel);
    bodyEl.appendChild(filterBar);

    const viewItems = getFilteredLibrary(lib, groups);
    const cardRefs = [];

    const emptySearchNote = document.createElement('div');
    emptySearchNote.className = 'tt-m-note';
    emptySearchNote.textContent = t('noSearchMatches');
    emptySearchNote.style.display = 'none';

    const applySearch = () => {
      const q = state.librarySearch.trim().toLocaleLowerCase();
      let visible = 0;
      for (const ref of cardRefs) {
        const match = !q || ref.name.toLocaleLowerCase().includes(q);
        ref.card.hidden = !match;
        if (match) visible++;
      }
      emptySearchNote.style.display = visible === 0 ? 'block' : 'none';
    };

    search.addEventListener('input', () => {
      state.librarySearch = search.value;
      applySearch();
    });

    viewItems.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'tt-m-card';
      card.appendChild(createPreviewCanvas(item.data));

      const info = document.createElement('div');
      info.className = 'tt-m-info';

      const displayName = item.name || t('unnamed');
      cardRefs.push({ card, name: displayName });

      const titleRow = document.createElement('div');
      titleRow.className = 'tt-card-title-row';
      const nameEl = document.createElement('div');
      nameEl.className = 'tt-m-name';
      nameEl.textContent = displayName;
      const favBtn = document.createElement('button');
      favBtn.type = 'button';
      favBtn.className = 'tt-fav-btn' + (item.favorite ? ' is-fav' : '');
      favBtn.textContent = item.favorite ? '★' : '☆';
      favBtn.title = item.favorite ? t('favTooltipRemove') : t('favTooltipAdd');
      favBtn.addEventListener('click', () => {
        const cur = loadLibrary();
        const found = cur.find((m) => m.id === item.id);
        if (!found) return;
        found.favorite = !found.favorite;
        saveLibrary(cur);
        renderBody();
      });
      titleRow.append(nameEl, favBtn);

      const dims = item.data?.tiles ? `${item.data.tiles.length}×${item.data.tiles[0]?.length || 0}` : '?';
      const meta = document.createElement('div');
      meta.className = 'tt-m-meta';
      meta.textContent = t('sizeMeta', dims, item.data?.tankSpawns?.length || 0, item.data?.crateSpawns?.length || 0);

      const actions = document.createElement('div');
      actions.className = 'tt-m-actions';

      const itemKey = item.id;
      const isLoaded = state.sessionLoadedIds.has(itemKey);

      const useBtn = makeBtn(isLoaded ? t('loadedBtn') : t('useInGame'), isLoaded ? 'green' : 'blue', async () => {
        if (state.isBusy) return;
        state.isBusy = true;
        useBtn.disabled = true;
        useBtn.textContent = t('loadingBtn');

        const requestedId = state.libTargetSlot === '__NEW__' ? null : Number(state.libTargetSlot);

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

      actions.appendChild(makeBtn(t('pngShort'), 'grey', () => {
        downloadMazePng(item.name || 'maze', item.data);
      }, true));

      actions.appendChild(makeBtn(t('editBtn'), 'grey', () => {
        if (state.isBusy) return;
        openLibraryMazeInEditor(item);
      }, true));

      actions.appendChild(makeBtn(t('duplicateBtn'), 'grey', () => {
        const cur = loadLibrary();
        const dupName = buildDuplicateName(item.name || 'Untitled', cur.map((m) => m.name));
        const newId = 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        const dupItem = {
          id: newId,
          name: dupName,
          savedAt: new Date().toISOString(),
          favorite: false,
          data: JSON.parse(JSON.stringify(item.data)),
        };
        const idx = cur.findIndex((m) => m.id === item.id);
        if (idx >= 0) cur.splice(idx + 1, 0, dupItem);
        else cur.unshift(dupItem);
        saveLibrary(cur);
        renderBody();
        toast(t('toastDuplicated', dupName));
      }, true));

      actions.appendChild(makeBtn(t('colorsBtn'), 'grey', () => {
        openColorSwapDialog(displayName, item.data, (nextData) => {
          const cur = loadLibrary();
          const found = cur.find((m) => m.id === item.id);
          if (!found) return;
          found.data = nextData;
          saveLibrary(cur);
          renderBody();
          toast(t('toastColorsUpdated', displayName));
        });
      }, true));

      actions.appendChild(makeBtn(t('renameBtn'), 'grey', async () => {
        const val = await showDialog({
          title: t('renameBtn'),
          inputValue: item.name || '',
          confirmText: t('renameBtn'),
          confirmVariant: 'blue',
        });
        if (val === null) return;
        const clean = val.trim().slice(0, MAX_NAME_LENGTH);
        if (!clean) {
          toast(t('errEmptyMazeName'), true);
          return;
        }
        const cur = loadLibrary();
        const found = cur.find((m) => m.id === item.id);
        if (!found) return;
        found.name = clean;
        saveLibrary(cur);
        renderBody();
        toast(t('toastRenamed', clean));
      }, true));

      actions.appendChild(makeBtn(t('delete'), 'red', async () => {
        if (!(await showDialog({ title: t('delete'), message: t('confirmDeleteMaze', displayName), confirmText: t('delete'), confirmVariant: 'red' }))) return;
        const cur = loadLibrary();
        const delIdx = cur.findIndex((m) => m.id === item.id);
        if (delIdx < 0) return;
        cur.splice(delIdx, 1);
        saveLibrary(cur);
        removeMazeIdFromAllGroups(item.id);
        renderBody();
        toast(t('toastDeleted'));
      }, true));

      info.append(titleRow, meta, actions);
      card.appendChild(info);
      bodyEl.appendChild(card);
    });

    bodyEl.appendChild(emptySearchNote);
    applySearch();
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
    nameInput.addEventListener('input', () => { eg.name = nameInput.value; });

    const hint = document.createElement('div');
    hint.className = 'tt-muted-label';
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

        pick.addEventListener('click', () => {
          const curIdx = eg.mazeIds.indexOf(item.id);
          if (curIdx >= 0) eg.mazeIds.splice(curIdx, 1);
          else eg.mazeIds.push(item.id);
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
        const res = await applyMapGroup(chosen, (msg) => { loadSelBtn.textContent = msg; });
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
          const res = await applyMapGroup(picked, (msg) => { randBtn.textContent = msg; });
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
      state.editingGroup = { id: grp.id, name: grp.name || '', mazeIds: resolved.map((m) => m.id) };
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
    hint.className = 'tt-muted-label';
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

  function renderAutoRotateCard(groups, lib) {
    const card = document.createElement('div');
    card.className = 'tt-rot-card';

    const head = document.createElement('div');
    head.className = 'tt-rot-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'tt-rot-title-wrap';
    const title = document.createElement('div');
    title.className = 'tt-m-name';
    title.style.fontSize = '14px';
    title.textContent = t('rotTitle');

    const led = document.createElement('span');
    led.className = 'tt-rot-led' + (rotation.enabled ? ' on' : '');
    led.textContent = rotation.enabled ? `● ${t('rotBadgeOn')}` : `○ ${t('rotBadgeOff')}`;
    titleWrap.append(title, led);

    const btns = document.createElement('div');
    btns.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;';

    const shuffleBtn = makeBtn(t('rotShuffleBtn'), 'blue', () => performRandomRotation(false), true);
    shuffleBtn.disabled = rotation.enabled || state.isBusy;

    const toggleBtn = makeBtn(
      rotation.enabled ? t('rotDisableBtn') : t('rotEnableBtn'),
      rotation.enabled ? 'red' : 'green',
      () => (rotation.enabled ? stopAutoRotate() : startAutoRotate()),
      true
    );
    toggleBtn.disabled = state.isBusy;

    const restoreBtn = makeBtn(t('rotRestoreBtn'), 'grey', restoreOriginalSlots, true);
    const hasBackup = !!getSlotBackup(detectPlayerId());
    restoreBtn.disabled = rotation.enabled || state.isBusy || !hasBackup;

    btns.append(shuffleBtn, toggleBtn, restoreBtn);
    head.append(titleWrap, btns);

    const poolRow = document.createElement('div');
    poolRow.className = 'tt-rot-pool';
    const poolLbl = document.createElement('span');
    poolLbl.className = 'tt-muted-label';
    poolLbl.textContent = t('rotPoolLabel');
    poolRow.appendChild(poolLbl);

    const activeGroupIds = rotationSettings.groupIds.filter((id) => groups.some((g) => g.id === id));
    const useAllLib = activeGroupIds.length === 0;

    const allLbl = document.createElement('label');
    allLbl.className = 'tt-rot-check';
    const allCb = document.createElement('input');
    allCb.type = 'checkbox';
    allCb.checked = useAllLib;
    allCb.disabled = rotation.enabled || state.isBusy;
    allCb.addEventListener('change', () => {
      if (allCb.checked) {
        rotationSettings.groupIds = [];
        saveRotationSettings();
        renderBody();
      } else if (groups.length) {
        rotationSettings.groupIds = [groups[0].id];
        saveRotationSettings();
        renderBody();
      } else {
        allCb.checked = true;
      }
    });
    const allTxt = document.createElement('span');
    allTxt.textContent = `${t('rotAllLibrary')} (${lib.length})`;
    allLbl.append(allCb, allTxt);
    poolRow.appendChild(allLbl);

    for (const grp of groups) {
      const lbl = document.createElement('label');
      lbl.className = 'tt-rot-check';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = activeGroupIds.includes(grp.id);
      cb.disabled = rotation.enabled || state.isBusy;
      cb.addEventListener('change', () => {
        const set = new Set(activeGroupIds);
        if (cb.checked) set.add(grp.id);
        else set.delete(grp.id);
        rotationSettings.groupIds = [...set];
        saveRotationSettings();
        renderBody();
      });
      const txt = document.createElement('span');
      txt.textContent = `${grp.name || t('unnamed')} (${resolveGroupMazes(grp, lib).length})`;
      lbl.append(cb, txt);
      poolRow.appendChild(lbl);
    }

    const tankSel = document.createElement('select');
    tankSel.className = 'tt-rot-select';
    tankSel.disabled = rotation.enabled || state.isBusy;
    [
      ['any', t('rotTankAny')],
      ['2-4', t('rotTank2to4')],
      ['4+', t('rotTank4plus')],
      ['6+', t('rotTank6plus')],
    ].forEach(([val, label]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = label;
      tankSel.appendChild(opt);
    });
    tankSel.value = rotationSettings.tankFilter || 'any';
    tankSel.addEventListener('change', () => {
      rotationSettings.tankFilter = tankSel.value;
      saveRotationSettings();
      renderBody();
    });
    poolRow.appendChild(tankSel);

    const readyCount = getRotationPool().unique.size;
    const readySpan = document.createElement('span');
    readySpan.className = 'tt-rot-ready';
    readySpan.textContent = `• ${t('rotPoolReady', readyCount)}`;
    poolRow.appendChild(readySpan);

    const status = document.createElement('div');
    status.className = 'tt-rot-status';
    const statusText = rotation.statusArg != null ? t(rotation.statusKey, rotation.statusArg) : t(rotation.statusKey);
    const lastText = rotation.lastLoaded.length
      ? ' • ' + t('rotLastLoaded', rotation.lastGroup, rotation.lastLoaded.join(', '))
      : '';
    status.textContent = statusText + lastText;

    card.append(head, poolRow, status);
    return card;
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
    leftBtns.appendChild(makeBtn(t('autoGroupsBtn'), 'green', () => {
      if (state.isBusy) return;
      const { created, synced } = createOrSyncAutoGroups();
      renderBody();
      toast(t('toastAutoGroupsReady', created, synced));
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
      if (grp.autoKey) {
        const autoPill = document.createElement('span');
        autoPill.className = 'tt-auto-pill';
        autoPill.textContent = t('autoBadge');
        titleWrap.appendChild(autoPill);
      }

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
            const res = await applyMapGroup(pickRandomItems(resolved, maxSlots), (msg) => { randBtn.textContent = msg; });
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
            const res = await applyMapGroup(resolved.slice(0, maxSlots), (msg) => { firstBtn.textContent = msg; });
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
            const res = await applyMapGroup(resolved, (msg) => { loadBtn.textContent = msg; });
            if (res.truncated) toast(t('toastGroupPartialLimit', grp.name, res.loadedCount));
            else toast(t('toastGroupLoaded', grp.name, res.loadedCount));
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

      actions.appendChild(makeBtn(t('editBtn'), 'grey', () => {
        if (state.isBusy) return;
        state.editingGroup = { id: grp.id, name: grp.name || '', mazeIds: resolved.map((m) => m.id) };
        renderBody();
      }, true));

      actions.appendChild(makeBtn(t('delete'), 'red', async () => {
        if (state.isBusy) return;
        if (!(await showDialog({ title: t('delete'), message: t('confirmDeleteGroup', grp.name || t('unnamed')), confirmText: t('delete'), confirmVariant: 'red' }))) return;
        const cur = loadGroups();
        cur.splice(idx, 1);
        saveGroups(cur);
        renderBody();
        toast(t('toastGroupDeleted'));
      }, true));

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
    const dropzone = document.createElement('div');
    dropzone.className = 'tt-dropzone';

    const dzTitle = document.createElement('div');
    dzTitle.className = 'tt-m-name';
    dzTitle.style.fontSize = '13.5px';
    dzTitle.textContent = t('dropzoneTitle');

    const dzSub = document.createElement('div');
    dzSub.className = 'tt-muted-label';
    dzSub.style.fontSize = '11.5px';
    dzSub.textContent = t('dropzoneSub');

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.multiple = true;
    fileInput.accept = '.json,.txt,application/json,text/plain';
    fileInput.style.display = 'none';

    const pickBtn = makeBtn(t('chooseFile'), 'grey', (e) => {
      e.stopPropagation();
      fileInput.click();
    }, true);

    dropzone.append(dzTitle, dzSub, pickBtn, fileInput);
    dropzone.addEventListener('click', () => fileInput.click());

    const ta = document.createElement('textarea');
    ta.className = 'tt-m-textarea';
    ta.placeholder = t('placeholder');

    const errText = document.createElement('div');
    errText.className = 'tt-err-text';

    const previewBox = document.createElement('div');
    previewBox.className = 'tt-m-card';
    previewBox.style.display = 'none';

    const singleWrap = document.createElement('div');
    singleWrap.style.cssText = 'display:flex;flex-direction:column;gap:9px;';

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

    const importBtn = makeBtn(t('importBtn'), 'blue', async () => {
      if (!state.pendingImport) {
        tryPreviewFromText();
        if (state.pendingBulkImport && state.pendingBulkImport.items.length > 1) {
          doBulkImport();
          return;
        }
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

    singleWrap.append(nameInput, targetSelect, importBtn);

    const bulkWrap = document.createElement('div');
    bulkWrap.style.cssText = 'display:none;flex-direction:column;gap:9px;';

    const bulkSummaryEl = document.createElement('div');
    bulkSummaryEl.className = 'tt-muted-label';

    const bulkGrid = document.createElement('div');
    bulkGrid.className = 'tt-bulk-grid';

    const bulkTargetSel = document.createElement('select');
    bulkTargetSel.className = 'tt-m-select';
    [
      ['__LIB__', t('bulkSaveLib')],
      ['__LIB_GROUP__', t('bulkSaveLibAndGroup')],
    ].forEach(([val, label]) => {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = label;
      bulkTargetSel.appendChild(opt);
    });

    const bulkGroupInput = document.createElement('input');
    bulkGroupInput.className = 'tt-m-input';
    bulkGroupInput.placeholder = t('bulkGroupPlaceholder');
    bulkGroupInput.maxLength = 32;
    bulkGroupInput.style.display = 'none';

    bulkTargetSel.addEventListener('change', () => {
      bulkGroupInput.style.display = bulkTargetSel.value === '__LIB_GROUP__' ? 'block' : 'none';
    });

    const bulkImportBtn = makeBtn(t('bulkImportBtn', 0), 'green', () => doBulkImport());

    function doBulkImport() {
      const bulk = state.pendingBulkImport;
      if (!bulk || !bulk.items.length) return;
      let addedCount = 0;
      const importedIds = [];
      for (const m of bulk.items) {
        const res = ensureInLibrary(m.name || 'Imported', m.data);
        if (res.added) addedCount++;
        importedIds.push(res.id);
      }
      const uniqueIds = [...new Set(importedIds)];

      if (bulkTargetSel.value === '__LIB_GROUP__') {
        const grpName = (bulkGroupInput.value.trim() || t('bulkDefaultGroupName', uniqueIds.length)).slice(0, 32);
        const groups = loadGroups();
        groups.unshift({
          id: 'g_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
          name: grpName,
          mazeIds: uniqueIds,
          updatedAt: new Date().toISOString(),
        });
        saveGroups(groups);
        state.pendingBulkImport = null;
        toast(t('toastBulkImported', addedCount, bulk.items.length, grpName));
        state.activeTab = 'groups';
        renderBody();
      } else {
        state.pendingBulkImport = null;
        toast(t('toastBulkImported', addedCount, bulk.items.length, null));
        state.activeTab = 'library';
        renderBody();
      }
    }

    bulkWrap.append(bulkSummaryEl, bulkGrid, bulkTargetSel, bulkGroupInput, bulkImportBtn);

    function showParsedResults(items, skipped) {
      errText.style.display = 'none';
      previewBox.style.display = 'none';
      previewBox.replaceChildren();
      bulkGrid.replaceChildren();
      state.pendingImport = null;
      state.pendingBulkImport = null;

      if (!items.length) {
        singleWrap.style.display = 'flex';
        bulkWrap.style.display = 'none';
        if (skipped > 0) {
          errText.textContent = t('errInvalidData');
          errText.style.display = 'block';
        }
        return;
      }

      if (items.length === 1) {
        const parsed = items[0];
        state.pendingImport = parsed;
        nameInput.value = parsed.name.slice(0, MAX_NAME_LENGTH);
        previewBox.appendChild(createPreviewCanvas(parsed.data, 172, 108));
        const txt = document.createElement('div');
        txt.className = 'tt-preview-text';
        txt.textContent = t(
          'readyPreview',
          parsed.data.tiles.length,
          parsed.data.tiles[0].length,
          parsed.data.tankSpawns.length,
          parsed.data.crateSpawns.length
        );
        previewBox.appendChild(txt);
        previewBox.style.display = 'flex';
        singleWrap.style.display = 'flex';
        bulkWrap.style.display = 'none';
        return;
      }

      state.pendingBulkImport = { items, skipped };
      bulkSummaryEl.textContent = t('bulkSummary', items.length, skipped);
      bulkGroupInput.value = t('bulkDefaultGroupName', items.length);
      bulkImportBtn.textContent = t('bulkImportBtn', items.length);

      const renderLimit = Math.min(items.length, 40);
      for (let i = 0; i < renderLimit; i++) {
        const m = items[i];
        const card = document.createElement('div');
        card.className = 'tt-bulk-item';
        card.appendChild(createPreviewCanvas(m.data, 58, 38));
        const info = document.createElement('div');
        info.className = 'tt-m-info';
        const nm = document.createElement('div');
        nm.className = 'tt-m-name';
        nm.style.fontSize = '12px';
        nm.textContent = m.name || t('unnamed');
        const mt = document.createElement('div');
        mt.className = 'tt-m-meta';
        mt.style.fontSize = '10.5px';
        const dims = `${m.data.tiles.length}×${m.data.tiles[0].length}`;
        mt.textContent = `${dims} • ${m.data.tankSpawns.length}T • ${m.data.crateSpawns.length}C`;
        info.append(nm, mt);
        card.appendChild(info);
        bulkGrid.appendChild(card);
      }
      if (items.length > renderLimit) {
        const more = document.createElement('div');
        more.className = 'tt-m-more-pill';
        more.textContent = t('groupMoreBadge', items.length - renderLimit);
        bulkGrid.appendChild(more);
      }

      singleWrap.style.display = 'none';
      bulkWrap.style.display = 'flex';
    }

    function tryPreviewFromText() {
      const val = ta.value.trim();
      if (!val) {
        showParsedResults([], 0);
        return;
      }
      const res = parseBulkMazeInput(val);
      showParsedResults(res.items, res.skipped);
    }

    async function handleFiles(fileList) {
      const files = Array.from(fileList || []);
      if (!files.length) return;
      const allItems = [];
      let totalSkipped = 0;
      const singleTexts = [];
      for (const f of files) {
        try {
          const text = await f.text();
          singleTexts.push(text);
          const fallbackName = f.name.replace(/\.(json|txt)$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, MAX_NAME_LENGTH) || 'Imported Maze';
          const res = parseBulkMazeInput(text, fallbackName);
          allItems.push(...res.items);
          totalSkipped += res.skipped;
        } catch (_) {
          totalSkipped++;
        }
      }
      if (files.length === 1 && allItems.length === 1) {
        ta.value = singleTexts[0];
      } else {
        ta.value = '';
      }
      showParsedResults(allItems, totalSkipped);
    }

    fileInput.addEventListener('change', () => {
      handleFiles(fileInput.files);
      fileInput.value = '';
    });

    const wireDropTarget = (el) => {
      el.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropzone.classList.add('is-drag');
      });
      el.addEventListener('dragleave', () => {
        dropzone.classList.remove('is-drag');
      });
      el.addEventListener('drop', (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-drag');
        if (e.dataTransfer?.files?.length) {
          handleFiles(e.dataTransfer.files);
        } else {
          const droppedText = e.dataTransfer?.getData('text/plain');
          if (droppedText) {
            ta.value = droppedText;
            tryPreviewFromText();
          }
        }
      });
    };

    wireDropTarget(dropzone);
    wireDropTarget(ta);
    ta.addEventListener('input', tryPreviewFromText);

    bodyEl.append(dropzone, ta, errText, previewBox, singleWrap, bulkWrap);
  }

  function init() {
    if (document.body) buildUI();
    else document.addEventListener('DOMContentLoaded', buildUI, { once: true });
  }

  init();
})();