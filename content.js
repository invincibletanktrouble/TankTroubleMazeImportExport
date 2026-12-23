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

  const VERSION = '2.0.0';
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
  const PREMIUM_MAX_SLOTS = 20;
  const ROTATION_SLOT_COUNT = 3;
  const ROTATION_COOLDOWN_MS = 8000;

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
      rotNoMatchingGroups: 'No matching groups',
      rotShuffleBtn: 'Shuffle 3 Now',
      rotEnableBtn: 'Enable Auto-Rotate',
      rotDisableBtn: 'Stop Auto-Rotate',
      rotRestoreBtn: 'Restore Original Slots',
      rotStatusOff: 'Swaps 3 random maps automatically at each round countdown.',
      rotStatusWaiting: 'Listening for next round countdown...',
      rotStatusUpdating: (g) => `Swapping slots from "${g}"...`,
      rotStatusLoaded: 'Loaded 3 random maps.',
      rotStatusStopped: (msg) => `Stopped: ${msg}`,
      rotStatusRestored: 'Original slots restored.',
      rotLastLoaded: (g, names) => (g ? `Last (${g}): ${names}` : `Last: ${names}`),
      rotNeed3Mazes: 'Pick groups with at least 3 distinct library mazes.',
      rotNeed3Slots: 'Could not confirm at least 3 maze slots on this account.',
      rotPlayerChanged: 'Account changed — Auto-Rotate stopped.',
      rotNoBackup: 'No original-slot backup found for this account.',
      rotConfirmRestore: (n, dt) => `Restore ${n} original slot(s) backed up on ${dt}? Current in-game slots will be replaced.`,
      rotEnabledToast: 'Auto-Rotate enabled! Original slots backed up locally.',
      rotDisabledToast: 'Auto-Rotate stopped.',
      rotRandomDoneToast: 'Shuffled 3 random maps into slots!',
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
      rotNoMatchingGroups: '无匹配分组',
      rotShuffleBtn: '立即随机 3 张',
      rotEnableBtn: '开启自动轮换',
      rotDisableBtn: '停止自动轮换',
      rotRestoreBtn: '恢复原始槽位',
      rotStatusOff: '每回合开始倒计时自动随机更换 3 张地图。',
      rotStatusWaiting: '正在等待下一回合倒计时...',
      rotStatusUpdating: (g) => `正在从“${g}”更新槽位...`,
      rotStatusLoaded: '已载入 3 张随机地图。',
      rotStatusStopped: (msg) => `已停止：${msg}`,
      rotStatusRestored: '已恢复原始槽位。',
      rotLastLoaded: (g, names) => (g ? `上次 (${g})：${names}` : `上次：${names}`),
      rotNeed3Mazes: '请选择至少包含 3 张不同地图的分组。',
      rotNeed3Slots: '无法确认当前账号拥有至少 3 个地图槽位。',
      rotPlayerChanged: '检测到账号切换，已停止自动轮换。',
      rotNoBackup: '未找到当前账号的原始槽位备份。',
      rotConfirmRestore: (n, dt) => `确定恢复备份于 ${dt} 的 ${n} 张原始槽位地图吗？当前游戏槽位将被替换。`,
      rotEnabledToast: '自动轮换已开启！原槽位已自动备份到本地。',
      rotDisabledToast: '自动轮换已停止。',
      rotRandomDoneToast: '已随机载入 3 张地图！',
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
      rotNoMatchingGroups: 'Không có nhóm phù hợp',
      rotShuffleBtn: 'Đổi 3 map ngay',
      rotEnableBtn: 'Bật Tự xoay',
      rotDisableBtn: 'Tắt Tự xoay',
      rotRestoreBtn: 'Khôi phục ô gốc',
      rotStatusOff: 'Tự động đổi 3 map ngẫu nhiên khi bắt đầu đếm ngược mỗi ván.',
      rotStatusWaiting: 'Đang chờ đếm ngược ván tiếp theo...',
      rotStatusUpdating: (g) => `Đang cập nhật ô từ "${g}"...`,
      rotStatusLoaded: 'Đã nạp 3 map ngẫu nhiên.',
      rotStatusStopped: (msg) => `Đã dừng: ${msg}`,
      rotStatusRestored: 'Đã khôi phục các ô gốc.',
      rotLastLoaded: (g, names) => (g ? `Gần nhất (${g}): ${names}` : `Gần nhất: ${names}`),
      rotNeed3Mazes: 'Hãy chọn các nhóm có ít nhất 3 map khác nhau.',
      rotNeed3Slots: 'Không xác nhận được tài khoản có ít nhất 3 ô map.',
      rotPlayerChanged: 'Tài khoản đã thay đổi — đã dừng Tự xoay.',
      rotNoBackup: 'Không có bản sao lưu ô gốc cho tài khoản này.',
      rotConfirmRestore: (n, dt) => `Khôi phục ${n} map gốc đã sao lưu lúc ${dt}? Các ô hiện tại sẽ bị ghi đè.`,
      rotEnabledToast: 'Đã bật Tự xoay! Các ô gốc đã được sao lưu cục bộ.',
      rotDisabledToast: 'Đã tắt Tự xoay.',
      rotRandomDoneToast: 'Đã nạp 3 map ngẫu nhiên!',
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
      rotNoMatchingGroups: 'Нет подходящих групп',
      rotShuffleBtn: 'Сменить 3 сейчас',
      rotEnableBtn: 'Включить автосмену',
      rotDisableBtn: 'Остановить автосмену',
      rotRestoreBtn: 'Вернуть исходные слоты',
      rotStatusOff: 'Автоматически меняет 3 случайные карты на отсчёте каждого раунда.',
      rotStatusWaiting: 'Ожидание отсчёта следующего раунда...',
      rotStatusUpdating: (g) => `Обновление слотов из «${g}»...`,
      rotStatusLoaded: 'Загружены 3 случайные карты.',
      rotStatusStopped: (msg) => `Остановлено: ${msg}`,
      rotStatusRestored: 'Исходные слоты восстановлены.',
      rotLastLoaded: (g, names) => (g ? `Последнее (${g}): ${names}` : `Последнее: ${names}`),
      rotNeed3Mazes: 'Выберите группы минимум с 3 разными картами из Библиотеки.',
      rotNeed3Slots: 'Не удалось подтвердить наличие минимум 3 слотов на этом аккаунте.',
      rotPlayerChanged: 'Аккаунт изменился — автосмена остановлена.',
      rotNoBackup: 'Резервная копия исходных слотов для этого аккаунта не найдена.',
      rotConfirmRestore: (n, dt) => `Восстановить исходные слоты (${n}) из копии от ${dt}? Текущие карты в игре будут заменены.`,
      rotEnabledToast: 'Автосмена включена! Исходные слоты сохранены локально.',
      rotDisabledToast: 'Автосмена остановлена.',
      rotRandomDoneToast: 'В слоты загружены 3 случайные карты!',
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

  function loadRotationSettings() {
    try {
      const parsed = JSON.parse(localStorage.getItem(ROTATION_SETTINGS_KEY) || '{}');
      return { groupIds: Array.isArray(parsed.groupIds) ? parsed.groupIds : [] };
    } catch (_) {
      return { groupIds: [] };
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
  };

  // Passive read-only WebSocket listener — active only while Auto-Rotate is enabled
  const nativeWebSocket = window.WebSocket;
  if (nativeWebSocket) {
    window.WebSocket = new Proxy(nativeWebSocket, {
      construct(target, args, newTarget) {
        const socket = Reflect.construct(target, args, newTarget);
        socket.addEventListener('message', (event) => {
          if (!rotation.enabled || typeof event.data !== 'string' || event.data.length > 1000) return;
          try {
            const packet = JSON.parse(event.data);
            if (packet && packet._typeId === 25 && packet.value === 3) {
              onRotationCountdown();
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
    if (open !== state.barVisible) {
      state.barVisible = open;
      barEl.style.display = open ? 'flex' : 'none';
      updateStaticLabels();
      if (open) {
        ensureSpritesLoaded();
        setTimeout(detectSlotLimit, 300);
      }
      if (!open) {
        closeLangMenu();
        closeActiveDialog();
        clearLibraryEditSession();
        if (state.modalOpen) closeModal();
      }
    }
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

  function ensureOverlayEditHooks(overlay) {
    if (!overlay || overlay.__ttLibEditHooked__) return;
    overlay.__ttLibEditHooked__ = true;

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
      selectRotationMazes();
      if (!(await refreshGameMazes(true))) throw new Error(t('errNoPlayerId'));
      const pid = detectPlayerId();
      if (!pid || getEffectiveMaxSlots() < ROTATION_SLOT_COUNT) {
        throw new Error(t('rotNeed3Slots'));
      }
      ensureSlotBackup(pid);
      rotation.playerId = String(pid);
      rotation.enabled = true;
      rotation.statusKey = 'rotStatusWaiting';
      rotation.statusArg = null;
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
    rotation.statusKey = 'rotStatusOff';
    rotation.statusArg = null;
    toast(t('rotDisabledToast'));
    refreshAutoRotateView();
  }

  // Optimized: uses cached slot IDs on automatic rounds (3 AJAX calls instead of 5)
  async function writeRotationMazes(selection, useCachedSlots) {
    const pid = detectPlayerId();
    if (!pid) throw new Error(t('errNoPlayerId'));
    if (rotation.enabled && rotation.playerId && String(pid) !== rotation.playerId) {
      throw new Error(t('rotPlayerChanged'));
    }

    if (!useCachedSlots || state.gameMazes.length < ROTATION_SLOT_COUNT) {
      if (!(await refreshGameMazes(true))) throw new Error(t('errNoPlayerId'));
    }

    if (getEffectiveMaxSlots() < ROTATION_SLOT_COUNT) {
      throw new Error(t('rotNeed3Slots'));
    }
    ensureSlotBackup(pid);

    for (let i = 0; i < ROTATION_SLOT_COUNT; i++) {
      if (String(detectPlayerId()) !== String(pid)) {
        throw new Error(t('rotPlayerChanged'));
      }
      const m = selection.mazes[i];
      const cleanName = (m.name || 'Maze').slice(0, MAX_NAME_LENGTH);
      const targetId = state.gameMazes[i] ? Number(state.gameMazes[i].mazeId) : null;
      const out = await rpcCall('tanktrouble.customMaze.saveMaze', [pid, targetId, cleanName, m.data]);

      const savedId = out?.mazeId ?? targetId;
      if (state.gameMazes[i]) {
        state.gameMazes[i] = { ...state.gameMazes[i], mazeId: savedId, name: cleanName, data: m.data };
      } else if (savedId != null) {
        state.gameMazes.push({ mazeId: savedId, name: cleanName, data: m.data });
      }

      if (i < ROTATION_SLOT_COUNT - 1) await sleep(180);
    }

    refreshMazeCreatorInPlace();
    rotation.lastLoaded = selection.mazes.map((m) => m.name || t('unnamed'));
    rotation.lastGroup = selection.group || '';
  }

  async function performRandomRotation(automatic) {
    if (state.isBusy || (automatic && !rotation.enabled)) return;
    state.isBusy = true;
    try {
      const selection = selectRotationMazes();
      rotation.statusKey = 'rotStatusUpdating';
      rotation.statusArg = selection.group;
      refreshAutoRotateView();

      await writeRotationMazes(selection, automatic);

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
  let langMenuEl = null, langMenuAnchor = null, activeDialogCancel = null, editBannerEl = null, editBannerTimer = null;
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
    if (barExpBtn) barExpBtn.textContent = t('barExport');
    if (barImpBtn) barImpBtn.textContent = t('barImport');
    if (barLibBtn) barLibBtn.textContent = t('barLibrary', loadLibrary().length);
    if (barGrpBtn) barGrpBtn.textContent = t('barGroups', loadGroups().length);
    if (barLangBtn) {
      barLangBtn.textContent = `${t('langBtn')} ▾`;
      barLangBtn.title = t('langTooltip');
    }
    if (titleEl) titleEl.textContent = t('title');
    if (refreshBtn) refreshBtn.textContent = t('refresh');
    if (modalLangBtn) {
      modalLangBtn.textContent = `${t('langBtn')} ▾`;
      modalLangBtn.title = t('langTooltip');
    }
    if (creditPrefixEl) creditPrefixEl.textContent = t('madeByPrefix');
    if (tabBtns.game) tabBtns.game.textContent = t('tabGame');
    if (tabBtns.library) tabBtns.library.textContent = t('tabLibrary');
    if (tabBtns.groups) tabBtns.groups.textContent = t('tabGroups');
    if (tabBtns.import) tabBtns.import.textContent = t('tabImport');
    updateEditBanner();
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
      #tt-maze-backdrop button,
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
        position: fixed; top: 58px; left: 50%; transform: translateX(-50%);
        z-index: 99997; display: none;
        padding: 5px 14px; border-radius: 8px;
        background: linear-gradient(180deg, #34b857 0%, #208c3d 100%);
        border: 2px solid #176c2e; color: #ffffff;
        font-family: var(--tt-ui-font); font-size: 12px; font-weight: 800;
        text-shadow: 0 1px 1px rgba(0, 0, 0, 0.3);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.38);
        white-space: nowrap; pointer-events: none;
        opacity: 0; transition: opacity 0.25s ease;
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

    langMenuEl.innerHTML = '';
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

  function closeModal() {
    if (state.isBusy) return;
    closeLangMenu();
    closeActiveDialog();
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

    editBannerEl = document.createElement('div');
    editBannerEl.id = 'tt-edit-banner';
    document.body.appendChild(editBannerEl);

    toastEl = document.createElement('div');
    toastEl.id = 'tt-maze-toast';
    document.body.appendChild(toastEl);

    applyTheme();
    updateStaticLabels();

    const obs = new MutationObserver(() => syncVisibility());
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    setInterval(syncVisibility, 400);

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
    bodyEl.innerHTML = '';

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
    const group = groups.find((g) => g.id === state.libraryGroup);
    const items = group ? lib.filter((item) => (group.mazeIds || []).includes(item.id)) : [...lib];
    return items.sort(
      state.librarySort === 'name'
        ? (a, b) => (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' })
        : (a, b) => (Date.parse(b.savedAt) || 0) - (Date.parse(a.savedAt) || 0)
    );
  }

  function renderLibraryTab() {
    const lib = loadLibrary();
    const groups = loadGroups();
    const canAppend = hasFreeSlot();

    // Round Auto-Rotate pinned at the top of My Library when groups exist
    if (groups.length) {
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
    groups.forEach((g) => {
      const opt = document.createElement('option');
      opt.value = g.id;
      opt.textContent = g.name || t('unnamed');
      grpSel.appendChild(opt);
    });
    if (!groups.some((g) => g.id === state.libraryGroup)) state.libraryGroup = '';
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

      const nameEl = document.createElement('div');
      nameEl.className = 'tt-m-name';
      nameEl.textContent = displayName;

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

      actions.appendChild(makeBtn(t('editBtn'), 'grey', () => {
        if (state.isBusy) return;
        openLibraryMazeInEditor(item);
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

      info.append(nameEl, meta, actions);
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

    for (const grp of groups) {
      const lbl = document.createElement('label');
      lbl.className = 'tt-rot-check';
      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = rotationSettings.groupIds.includes(grp.id);
      cb.disabled = rotation.enabled || state.isBusy;
      cb.addEventListener('change', () => {
        const set = new Set(rotationSettings.groupIds);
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
    hint.className = 'tt-muted-label';
    hint.textContent = t('pasteHint');
    topRow.appendChild(hint);

    const ta = document.createElement('textarea');
    ta.className = 'tt-m-textarea';
    ta.placeholder = t('placeholder');

    const errText = document.createElement('div');
    errText.className = 'tt-err-text';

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
