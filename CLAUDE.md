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
`/Users/au/Projects/swaralaya-private/scripts/sync.sh` — uploads data to R2 and pushes git repos.

## Dependencies
- `js/sanscript.js` — copied from paniniyam; handles all transliteration via `Sanscript.t(text, from, to)`.
- Google Fonts: Tiro Devanagari Sanskrit, Noto Sans Devanagari, Noto Sans.
