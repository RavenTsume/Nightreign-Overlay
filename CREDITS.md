# Nightreign Overlay — CREDITS

> If you see anything missing or incorrectly attributed, please inform the original author of this project: https://github.com/shahf215

This fork of the original project was created to get rid of the hotkeys for the map.
All credit goes to shahf215.
Github link to the original repo: https://github.com/shahf215/Nightreign-Overlay
---

### A. POI coordinate dataset (derived from Nightreign Router)
- **File in this repo:** `assets/data/poi_coordinates_with_ids.json`
- **Upstream origin:** `nightreign-map-router` → `public/assets/maps/poi_coordinates_with_ids.json`
- **License of upstream:** MIT (© 2025 Nikolas (Daniel) Vincenti)
- **Modifications made here:**
  - Retained the same JSON structure (`[{ id, coordinates: [x,y] }]`).
  - Adjusted a few coordinates for better on‑screen alignment in the overlay:
    - POI **23**: `(1291.88, 915.88) → (1291.88, 917)`
    - POI **92**: `(1811.67, 826) → (1811.67, 860)`
    - POI **158**: `(1245.82, 916.36) → (1245.82, 873)`
    - POI **159**: `(1237.45, 832.36) → (1237.45, 895)`
  - Added **POI 214** to place special events: `(700, 1390)`.
- **Attribution notice:** This repository includes data derived from *Nightreign Router* under the MIT License. See §4 for license notices.

---

### B. DLC layouts (The Forsaken Hollows) — extracted from game data
- **Files in this repo:** the DLC entries in `public/assets/data/patterns_by_nightlord/*.json` (layout numbers 1001–1200, including the new `Harmonia.json` and `Straghess.json`), `seed_data.json` (seed ids 1001–1200; the 80 Great Hollow seeds use the Great Hollow slots 28–40 in `coordsXY.json`), POIs 216 and up in `poi_uv_with_ids.json`, and the DLC night bosses in `nightreign_rune_drops.json`.
- **How they were made:** read from the game's own `regulation.bin` (a local install, read-only) with a one-off script. Param layouts were decoded with the paramdef definitions and row names of **Smithbox** by vawser (https://github.com/vawser/Smithbox, GPL-3.0). Those files were only used as a reference and are not included in this repository.
- **Accuracy:** the same pipeline rebuilds the 320 base-game layouts at 92–100% per category against the existing data, and the finder slots at 99.9%. Some DLC names are derived from internal row names (e.g. "Day 1 Balancers Raid", "Camp - Camp B").
- **Great Hollow map art and scan icons:** `public/assets/mapTypes/Great Hollow.webp` and the `mapIcons` entries of `scan_templates.json` were cut from an in-game screenshot of the Great Hollow map (seed 1194), with the run-specific icons painted out. The Great Hollow site positions were aligned with that screenshot (the game draws the Great Hollow about 1.22× larger than Limveld). Another seed tool's Great Hollow image was used only to check positions and the lower map layer; nothing from it is included.
- **New icon variants:** `fort_fire`, `fort_holy`, `fort_blight`, `greatchurch_electric`, `greatchurch_frostbite` and `greatchurch_sleep` combine the existing fort / great church icons with the element badge of the matching ruins icon.

---

## 2) Inspiration & research

- **thefifthmatt's data and pattern sheet:** Used to validate any pattern data/information.
  Site: https://thefifthmatt.github.io/nightreign/
- **Nightreign Router project:** Architectural ideas for organizing map data and coordinate pipelines.
  Repo: https://github.com/NikVince/nightreign-map-router/
- **Artimuz / Nightreign‑Seed‑Finder** — inspiration for parts of the UX and some image/layout references used to match the in‑game look and feel as well as publishing seed data and creating the 28 node design. 
  Repo: https://github.com/Artimuz/Nightreign-Seed-Finder
- **TRC – Nightreign Map Seed Recogniser (Google Apps Script):** Overall UX/flow (Nightlord selection → Map selection → click Churches/Rises → filter down to one seed + side details). Essential for early versions.
  Steam Community Post: https://steamcommunity.com/sharedfiles/filedetails/?id=3522891584

---

## 3) Licenses & notices

### Nightreign Router (MIT)
This project includes data adapted from **Nightreign Router** by **Nikolas (Daniel) Vincenti**, licensed under the **MIT License**. Original copyright and license notices:

```
MIT License

Copyright (c) 2025 Nikolas (Daniel) Vincenti

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 4) Thanks

- **thefifthmatt**
- **NikVince**
- **Artimuz**
- **TRC**

---

## 5) Contact / Corrections
- To request attribution changes or asset removal, please open an issue in this repo.