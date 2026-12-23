# TankTrouble Maze Import/Export

Export, import, share codes, download PNG previews, generate & mirror mazes, organize smart auto-groups, and auto-rotate played maps in **TankTrouble Maze Creator** — built in TankTrouble's native beveled UI style with **Light** and **Dark** themes.

* **Version:** `2.1.0`
* **Languages:** English (`EN`) • 中文 (`ZH`) • Tiếng Việt (`VI`) • Русский (`RU`)
* **Author:** [Invincible](https://github.com/invincibletanktrouble/TankTroubleMazeImportExport)

---

## Screenshots

<p align="center">
  <img width="760" alt="My Library & Auto-Rotate" src="https://github.com/user-attachments/assets/0cc5a5f8-6cd4-46d4-8e49-bd16aea53ac6" />
  <img width="760" " alt="Screenshot 2026-12-23 at 9 07 11 PM" src="https://github.com/user-attachments/assets/7d539910-3289-4f7b-8927-c91e30f2915a" />

</p>
<p align="center">
  <img width="48%" alt="Map Groups" src="https://github.com/user-attachments/assets/2dd8e6a4-659b-4d98-a198-07e23b13010f" />
  <img width="48%" alt="Main Interface" src="https://github.com/user-attachments/assets/b739d0a4-096c-471b-bd48-4e2eb0fd06ab" />
<img width="1710" height="1069" alt="Screenshot 2026-12-23 at 9 09 10 PM" src="https://github.com/user-attachments/assets/87bbbaba-0b9d-401a-966b-70931f9a5882" />

</p>

## Features (v2.1.0)

### Export & Import

* **Share Codes (`TTMAZE1:...`), `.JSON` & `PNG`:** Copy compact share codes, download `.json` files, or export themed high-resolution **PNG** preview cards (with maze name, dimensions, tank count, and crate count).
* **Bulk Import & Drag-and-Drop:** Drag and drop single or multiple `.json` / `.txt` files, library backup packs, JSON arrays, or paste multi-line `TTMAZE1:...` codes to batch-import straight into **My Library** or a brand-new **Map Group**.
* **Live Import Preview:** Preview rendered maps, dimensions, tank counts, and crate counts before importing.
* **Flexible Import Targets:** Add into a free slot, replace an existing slot, or choose **Save to My Library Only**.
* **Instant Live Refresh:** Updates Maze Creator in place while the overlay is open.

### In-Game Mazes

* View all currently saved in-game mazes with live thumbnails, dimensions, tank/crate counts, and account slot usage (`n / max`).
* One-click **Backup All**, **Save as Group**, and **Clear All** (automatically backs up current maps to your library before clearing).
* Per-map actions: **Copy Code**, **Download .JSON**, **PNG**, and **Save to Library**.

### Unlimited Local Library (`My Library`)

* **Create, Randomize & Edit Without Using Slots:** Use **`+ New Maze`** to build from scratch, **`🎲 Random Maze`** to generate a playable random maze in 1 click, or **`Edit`** on any library card to modify it in TankTrouble's native editor without touching in-game slots.
* **Favorites (`★`):** Star your best mazes to pin them to the top of the library and filter by **`★ Favorites`**.
* **1-Click Duplicate & Color Swap:** **`Duplicate`** clones any map as a template; **`Colors`** opens a live color swapper using TankTrouble's 20 official spray-can colors (Floor/Wall picks, **Shuffle Colors**, **Random Solid**, **Swap F ↔ W**, **Reset**).
* **Target Slot Chips:** Quickly pick **`+ New Slot`**, **`#1`**, **`#2`**, etc. When all slots are full, the target automatically steps backwards after each load.
* **Search, Sort & Filter:** Instant live search, sort by **Newest First** or **Name A–Z**, and filter by **Favorites** or any **Map Group**.
* **Manage & Back Up:** Load maps with session status (`Loaded ✓`), **Copy Code**, **`.JSON`**, **`PNG`**, **Rename**, **Delete**, plus full Library & Groups backup (**Export All** / **Restore File**).
* **Custom TankTrouble Dialogs:** Rename, color swap, delete, clear, and restore actions use custom themed dialogs instead of native browser popups.

### Native Editor Tools

When TankTrouble's native editor is open, a single ultra-compact top bar replaces the main toolbar so the maze stays unobstructed:

* **`🎲 Random`:** Generates a fresh, 100%-connected playable maze (`6×5` to `12×8`) with spaced tank & crate spawns and official palettes.
* **`⇆ Mirror L→R` / `⇅ Mirror T→B`:** Smart symmetry — doubles and mirrors your drawn section (opening the center seam) whenever it fits inside TankTrouble's `16×10` limit, or mirrors in-place for larger grids.
* **`⟳ Rotate 90°`:** Rotates tiles, walls, wall colors, and spawns clockwise with `16×10` bounds protection.
* **`Colors`:** Live color swapper with exact `(cols + 1) × (rows + 1)` border color support.

### Map Groups (`Map Groups`)

* Create unlimited presets (such as `2P Maps`, `8P Maps`, or an empty 0-map group to clear all in-game slots in one click).
* **`⚡ Auto Groups`:** 1-click button that creates and auto-syncs 5 smart `AUTO` groups (**`★ Favorites`**, **`2P Maps`**, **`4P Maps`**, **`6P Maps`**, **`8P Maps`**) whenever your library changes — while respecting any auto-group you delete.
* **Save Current In-Game** turns your active slots straight into a group.
* **Groups larger than your slot limit** automatically show **Open / Pick**, **Random N**, and **First N**.

### Round Auto-Rotate

* **Used-Map-Only Swapping (`#1`–`#max`):** Detects when one of *your* custom maps is played in a round and replaces only that used slot (across all slots up to `#max`) with a distinct random maze from your pool — never swaps maps during default maps or other players' maps.
* **Flexible Pool & Tank Filter:** Rotate from **`All Library`** or specific Map Groups, and filter by **`Tanks: Any`**, **`2–4 Tanks`**, **`4+ Tanks`**, or **`6+ Tanks`** with a live ready counter.
* **Manual Swap:** Click **Swap 1 Now** anytime to swap 1 random slot (`#1`–`#max`) immediately without enabling Auto-Rotate.
* **Per-Player Slot Backup:** Saves your current slots locally per player ID before rotating. Stop Auto-Rotate and click **Restore Original Slots** anytime to bring them back.
* **Lightweight & Safe:** Makes only 1 `saveMaze` call when your map is played (with a 4-second cooldown), stops automatically if the active player changes, and resets to **OFF** on page reload.
* *Tip:* Run Auto-Rotate in only one TankTrouble tab at a time.

### Themes & Multi-Language Dropdown

* **Light & Dark Mode:** Defaults to **Light** to match TankTrouble's native Maze Creator, with a 1-click **Dark** / **Light** toggle in both the top toolbar and modal header.
* **Language Dropdown (`EN ▾` / `中文 ▾` / `VI ▾` / `RU ▾`):** Switch instantly between **English**, **中文**, **Tiếng Việt**, and **Русский** from either the top toolbar or the modal header.

---

## Installation (Chrome / Brave / Edge)

1. Download or clone this repository:
   ```bash
   git clone https://github.com/invincibletanktrouble/TankTroubleMazeImportExport.git
   ```
2. Open `chrome://extensions`, `brave://extensions`, or `edge://extensions`.
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select the folder containing `manifest.json`.
5. Refresh [TankTrouble](https://tanktrouble.com) and open **Maze Creator** — the toolbar will appear automatically at the top.

> **Upgrading from v1.x / v2.0:** Replace the extension files (or run `git pull`) and click **Reload (↻)** on the extensions page. All existing Library, Map Groups, and language settings (`tt_custom_maze_*`) carry over automatically.

---

## Privacy & Safety

* **100% Local Storage:** Your library, map groups, favorites, theme, language, and original slot backups stay inside your browser's `localStorage`.
* **Same-Origin Only:** Saving, loading, deleting, and rotating mazes only communicates with TankTrouble's `/ajax/` endpoint.
* **Read-Only Round Detection:** Auto-Rotate passively checks played custom maze IDs (`getMazeVotes`) and round countdown packets only while active, and never modifies gameplay.
* **No External Tracking:** No third-party servers, trackers, or analytics.

---

## Credits

* **Invincible** — Creator & main developer.
* **raxlyr** — Scope of ideas/features from his mod: Dark Mode, Round Auto-Rotate, and Library enhancements (search, sort, group filter, and target slot selection).

Licensed under the [MIT License](LICENSE).
