# TankTrouble Maze Import/Export

Export, import, share codes, manage an unlimited local maze library, organize presets, and auto-rotate maps in **TankTrouble Maze Creator** — built in TankTrouble's native beveled UI style with **Light** and **Dark** themes.

* **Version:** `2.0.0`
* **Languages:** English (`EN`) • 中文 (`ZH`) • Tiếng Việt (`VI`) • Русский (`RU`)
* **Author:** [Invincible](https://github.com/invincibletanktrouble/TankTroubleMazeImportExport)

---
## Screenshots

<p align="center">
  <img width="760" alt="My Library & Auto-Rotate" src="https://github.com/user-attachments/assets/08fc29a5-8b09-4bd7-87ea-e56150737a84" />
</p>
<p align="center">
  <img width="48%" alt="Map Groups" src="https://github.com/user-attachments/assets/6a7a415a-a807-4bac-8e4b-cd7c79bd8b8d" />
  <img width="48%" alt="Main Interface" src="https://github.com/user-attachments/assets/15162d6a-a8d2-4578-b7b8-58d537c3e620" />
</p>

## Features (v2.0.0)

### Export & Import



* **Share Codes (`TTMAZE1:...`):** Copy compact share codes or download individual `.json` files for any maze.
* **Live Import Preview:** Load a `.json` / `.txt` file or paste a share code / raw JSON to preview the rendered map, dimensions, tank count, and crate count before importing.
* **Flexible Import Targets:** Add into a free slot, replace an existing slot, or choose **Save to My Library Only**.
* **Instant Live Refresh:** Updates Maze Creator in place while the overlay is open.

### In-Game Mazes

* View all currently saved in-game mazes with live thumbnails, dimensions, tank/crate counts, and account slot usage (`n / max`).
* One-click **Backup All**, **Save as Group**, and **Clear All** (automatically backs up current maps to your library before clearing).

### Unlimited Local Library (`My Library`)

* **Round Auto-Rotate:** Pinned at the top of **My Library** once you have at least one Map Group.
* **Target Slot Chips:** Quickly pick **`+ New Slot`**, **`#1`**, **`#2`**, etc. When all slots are full, the target automatically steps backwards after each load.
* **Search, Sort & Filter:** Instant live search, sort by **Newest First** or **Name A–Z**, and filter by any Map Group.
* **Manage & Back Up:** Load maps with session status (`Loaded ✓`), **Copy Code**, download **`.JSON`**, **Rename**, **Delete** (with confirmation), plus full Library & Groups backup (**Export All** / **Restore File**).

### Map Groups (`Map Groups`)

* Create unlimited presets (such as `2P Maps`, `8P Maps`, or an empty 0-map group to clear all in-game slots in one click).
* **Save Current In-Game** turns your active slots straight into a group.
* **Groups larger than your slot limit** automatically show **Open / Pick**, **Random N**, and **First N**.

### Round Auto-Rotate

* Automatically swaps **3 distinct random maps** from your selected group pool (or **All Groups** if none are checked) at each round countdown.
* **Manual Shuffle:** Click **Shuffle 3 Now** anytime to swap immediately without enabling Auto-Rotate.
* **Per-Player Slot Backup:** Saves your current slots locally per player ID before rotating. Stop Auto-Rotate and click **Restore Original Slots** anytime to bring them back.
* **Lightweight & Safe:** Uses cached slot IDs during automatic rounds (3 `saveMaze` calls with an 8-second cooldown), stops automatically if the active player changes, and resets to **OFF** on page reload.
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

> **Upgrading from v1.x:** Replace the extension files (or run `git pull`) and click **Reload (↻)** on the extensions page. All existing Library, Map Groups, and language settings (`tt_custom_maze_*`) carry over automatically.

---

## Privacy & Safety

* **100% Local Storage:** Your library, map groups, theme, language, and original slot backups stay inside your browser's `localStorage`.
* **Same-Origin Only:** Saving, loading, deleting, and rotating mazes only communicates with TankTrouble's `/ajax/` endpoint.
* **Read-Only Countdown Listener:** Auto-Rotate listens passively for the round countdown packet only while enabled and never modifies gameplay.
* **No External Tracking:** No third-party servers, trackers, or analytics.

---

## Credits

* **Invincible** — Creator & main developer.
* **raxlyr** — Dark Mode, Round Auto-Rotate, and Library feature ideas.
