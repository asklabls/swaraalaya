# Swaraalaya (स्वरालय) — Project Notes

## Overview
Swaraalaya is a static web app for Carnatic music reference. It is a sibling to Paniniyam and shares the same shell infrastructure (themes, script switching, drawers, nav, top bar, Ko-fi) but has entirely different content panels.

## Architecture
- **Pure static** HTML/CSS/JS — no build system, no frameworks, no bundler.
- Served from a single `index.html`. Assets in `css/`, `js/`, `img/`.
- Private/gated data goes in `private/` (gitignored) or on Cloudflare R2.

## Script Switching
- All Sanskrit/Indic UI text stores Devanagari in `el._devText` and renders via `translit(el._devText)`.
- The `.dev-text` CSS class marks elements that participate in script switching.
- `retranslit()` walks all `.dev-text` elements and re-renders them when the script changes.
- Scripts: Devanagari (default), Tamil, Telugu, Kannada, Malayalam, Bengali, Gujarati, Gurmukhi, Odia, IAST, ITRANS.

## Theming
- CSS variables defined on `:root` (Sandstone default) and overridden per `[data-theme]`.
- Available themes: sandstone, slate, forest, saffron, night.
- Theme preference persisted in `localStorage` under key `swaraalaya-theme`.

## localStorage Keys
| Key | Purpose |
|-----|---------|
| `swaraalaya-script` | Active transliteration script |
| `swaraalaya-theme` | Active theme |
| `swaraalaya-nav-pinned` | Whether nav drawer is pinned open |

## Content Panels (planned)
- **Svara** — the 7 svaras and their variants (śuddha / vikṛta)
- **Rāga** — melakartā scheme, janya rāgas, ārohaṇa/avarohaṇa
- **Tāḷa** — sapta tāḷas, aṅgas, cycle visualization
- **Kṛti** — compositions by Tyāgarāja, Muttusvāmi Dīkṣitar, Śyāmā Śāstri, etc.

## Sibling Project
`/Users/au/Projects/paniniyam/` — Pāṇinian grammar reference. Do not mix content.

## Private Scripts
`/Users/au/Projects/swaraalaya-private/scripts/sync.sh` — uploads data to R2 and pushes git repos.

## Obsidian Vault — Corpus Locations

All OCR'd source material lives in two Obsidian vaults:

| Source | Local Path |
|--------|-----------|
| Sangeeta Ratnakara vol. 1 | `/Users/au/Projects/_anant_vault/Books/Sangeeta-Ratnakara-vol1/_Sangeeta-Ratnakara-vol1_combined.md` |
| Sangeeta Ratnakara vol. 2 | `/Users/au/Projects/Obsidian_Development/OCR/Sangeeta-Ratnakara-vol2/_Sangeeta-Ratnakara-vol2_combined.md` |
| Sangeeta Ratnakara vol. 3 | `/Users/au/Projects/Obsidian_Development/OCR/Sangeeta-Ratnakara-vol3/_Sangeeta-Ratnakara-vol3_combined.md` |
| Sangeeta Ratnakara vol. 4 | `/Users/au/Projects/Obsidian_Development/OCR/Sangeeta-Ratnakara-vol4/_Sangeeta-Ratnakara-vol4_combined.md` |
| Tyāgarāja kīrtanalu | `/Users/au/Projects/Obsidian_Development/OCR/tyagaraja-kirtanalu/_tyagaraja-kirtanalu_combined.md` |
| Dīkṣitar compositions | `/Users/au/Projects/Obsidian_Development/OCR/dikshitar/_dikshitar_combined.md` |
| P. Sambamoorthy — South Indian Music (vols I, II, III, V) | `/Users/au/Projects/Obsidian_Development/OCR/South Indian Music-I, II, III and V/` |
| Bhatkhande Sangeeta Paddhati | On external drive — path TBD |

## Dependencies
- `js/sanscript.js` — copied from paniniyam; handles all transliteration via `Sanscript.t(text, from, to)`.
- Google Fonts: Tiro Devanagari Sanskrit, Noto Sans Devanagari, Noto Sans.
