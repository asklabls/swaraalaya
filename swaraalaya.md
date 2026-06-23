# Swaraalaya.com — Project Brainstorm

*Session started: June 2026. Continue this conversation to pick up where we left off.*

---

## The Problem We're Solving

Existing Carnatic portals (karnatik.com, rasikas.org, ragasurabhi.com) all share the same structural weaknesses:

- Cluttered, dated UI — no design intentionality
- Data stored as flat HTML pages, not as structured entities
- Lyrics riddled with typos because there is no single source of truth
- No cross-script printing or rendering
- No concept of "original language" — all versions are treated as equal siblings
- No connection between compositions and their theoretical foundations

---

## The Core Architectural Insight

**Separate the content from the script.**

Instead of storing a song as three separate hand-typed blobs (one Telugu, one Devanagari, one roman), store **one canonical representation per song** and *generate* all script renderings from it. This means:

- A typo fix is made once and propagates to every script automatically
- Cross-script printing (Telugu → Malayalam → Kannada → roman) is free
- The composer's original language becomes a metadata field, not a competing copy

---

## Scope Decision: Telugu + Sanskrit First

### Why this is the right wedge

- Tyagaraja (~950 songs) — predominantly Telugu, some Sanskrit
- Dikshitar (~450 songs) — predominantly Sanskrit, some Telugu/Tamil
- Together these cover the majority of what rasikas actually perform and search for
- Telugu and Sanskrit are **phonemically complete scripts** — lossless conversion in both directions

### Canonical script per composer

| Composer | Original Language | Canonical Script |
|---|---|---|
| Tyagaraja | Telugu | Telugu script |
| Dikshitar | Sanskrit | Devanagari |
| Syama Sastri | Telugu + Sanskrit | Telugu / Devanagari |
| Tamil composers (phase 2) | Tamil | Devanagari (reviewed transliteration by human proofreader) |

### The Tamil approach (phase 2)

Tamil script omits voicing/aspiration information (க = ka/kha/ga/gha). A Tamil-knowing reviewer reads the song and provides the closest Devanagari version. This is stored as canonical with metadata:
- `original_language: Tamil`
- `canonical_script: Devanagari`
- `verified_by: [name / date]`

This is honest, traceable, and still enables cross-script rendering for readers who want Malayalam or Telugu output.

---

## The Corpus You Already Have

This is the strongest starting position of any Carnatic portal project. No other public site — and very few institutions — have this combination in structured, editable form.

| Asset | Volumes | Format | Notes |
|---|---|---|---|
| Tyagaraja compositions | ~950 songs | Obsidian markdown | OCR'd from book |
| Dikshitar compositions | ~450 songs | Obsidian markdown | OCR'd personally |
| Sangeeta Ratnakara (Sarngadeva) | 4 volumes | Obsidian markdown | 13th c. Sanskrit treatise |
| Bhatkhande Sangeeta Paddhati | ? | OCR | Major Hindustani raga theory |
| P. Sambamoorthy — Carnatic Music | 6 volumes | OCR | The definitive Carnatic encyclopedia |

---

### Why each theoretical source matters

**Sangeeta Ratnakara (Sarngadeva, 13th c.)**
The shared root of both Hindustani and Carnatic systems before they diverged. Covers nada, svara, raga, tala, prayoga in Sanskrit. No carnatic portal currently connects compositions to this source. Swaraalaya could be the only place where a user reading a Dikshitar kriti in Kalyani can trace the raga back to what Sarngadeva wrote about it.

**Bhatkhande Sangeeta Paddhati**
Bhatkhande (early 20th c.) is the architect of the modern Hindustani raga classification system. Having his work gives Swaraalaya a rare comparative layer — showing how ragas that exist in both systems (Kalyani/Yaman, Bhairavi/Sindhu Bhairavi, Kharaharapriya/Kafi) relate, diverged, and were named differently. This is genuinely original scholarly content that no other portal has assembled. It also makes Swaraalaya useful to Hindustani listeners exploring Carnatic, a completely untapped audience.

**P. Sambamoorthy (6 volumes)**
This is the closest thing Carnatic music has to an encyclopedia. Sambamoorthy covers ragas, talas, composers, compositions, instruments, terminology, and historical context with a rigour no website currently matches. Having this OCR'd means every raga page on Swaraalaya can be grounded in Sambamoorthy's definitions — not crowd-sourced descriptions. It's the authoritative reference layer for the entire portal.

---

### What this combination unlocks that no other site can offer

A user looks up raga **Todi**:
- Sambamoorthy defines the raga, its characteristics, historical usage
- Sangeeta Ratnakara gives the ancient theoretical grounding
- Bhatkhande shows how it relates to Hindustani Todi and where they diverge
- The compositions layer shows every Tyagaraja and Dikshitar kriti in that raga
- All lyrics renderable in any script

That is a genuinely world-class raga page. Nothing like it exists anywhere.

---

## OCR Debt — Face This Honestly

### Telugu (Tyagaraja corpus)
- Telugu OCR is difficult: conjunct consonants, chandrabindu, anusvara, the ḷa/La distinction
- Errors are likely **systematic and consistent** — OCR engines fail in predictable patterns
- Consistent errors are fixable programmatically once identified

### Sanskrit/Devanagari (Dikshitar corpus)
- Better OCR quality overall
- Failure modes: visarga, anunasika, long vowels

### Sangeeta Ratnakara
- Sanskrit prose, not song lyrics — likely cleaner OCR
- Denser, more complex content structure

---

## Data Model (Entities, not pages)

The existing sites are built around *pages*. Swaraalaya should be built around *entities with relationships*.

### Core entities

**Composition**
- Canonical lyrics (by section: pallavi / anupallavi / charanam / madhyamakala / chittaswara)
- Original language + canonical script
- Word-by-word meaning (separate layer from transliteration)
- Translation
- Provenance / source

**Composer**
- Native language
- Period / tradition
- Mudra (signature)
- Geographical context

**Raga**
- Arohana / avarohana
- Melakarta or janya status
- Parent raga (if janya)
- Mood / rasa
- Chakra
- Link to Sangeeta Ratnakara references

**Tala**
- Structure
- Angam breakdown

**Cross-links**
- Composition → Raga
- Composition → Composer
- Composition → Deity / Theme
- Raga → Sangeeta Ratnakara chapter
- Composer → Compositions

---

## What This Unlocks

Once entities are properly related:

- Browse all Tyagaraja kritis in Kharaharapriya
- See all janya ragas of Kharaharapriya with compositions in each
- Click a raga → read what Sangeeta Ratnakara says about it
- Cross-script rendering of any song at the click of a button
- Search in any script — typing "endaro" or "ఎందరో" or "एंदरो" all find the same kriti
- Print view in chosen script, clean layout, no ads

---

## Design Direction

Reference: paniniyam.com for UI cleanliness — minimal, content-first, no visual clutter.

Core principles:
- White space is a feature, not wasted space
- The **song page** is the product — everything else serves it
- Typography that handles Indic scripts beautifully (Noto fonts as baseline)
- Translation and transliteration as **toggleable layers**, not separate pages
- Mobile reading is a first-class use case (people use these at concerts)

---

## Open Questions for Next Session

1. **What does your Obsidian structure look like?**
   - Do songs have YAML frontmatter with raga, tala, composer?
   - Are pallavi / anupallavi / charanam marked as sections, or a wall of text?
   - How are Sangeeta Ratnakara volumes organized — by chapter, by adhyaya?
   - Any existing cross-links between songs and ragas?

2. **What can be mined vs. what needs human curation?**
   - Show a sample song note from Obsidian
   - Show a sample Sangeeta Ratnakara page
   - Show a sample Sambamoorthy page — is it prose, structured entries, or both?
   - Show a sample Bhatkhande page — how is raga data structured?

3. **Copyright check (important)**
   - Bhatkhande died 1936 — likely public domain in most jurisdictions
   - P. Sambamoorthy died 1973 — copyright may still be active depending on publisher and country
   - Sangeeta Ratnakara (13th century) — fully public domain, no issue
   - For Sambamoorthy: using it as a *reference layer* for your own written descriptions is fine; reproducing his text verbatim at scale needs clarification. Worth checking with a music institution or the publisher before launch.

3. **Canonical encoding decision**
   - Native script as canonical (simpler, contributor-friendly)
   - vs. phonemic intermediate like ISO 15919 / IAST (more rigorous, harder for contributors)
   - Lean: native script as canonical for the portal

4. **Contribution model**
   - Small trusted circle (you + friends) to start?
   - Community contribution with moderation later?

5. **Phase 1 scope**
   - Just lyrics + cross-script rendering?
   - Or also raga reference, Sangeeta Ratnakara connections from day one?

---

## Next Step When You're Home

Open this file, share a screenshot or paste of:
- One song note from your Tyagaraja Obsidian vault
- One song note from your Dikshitar vault
- One page from your Sangeeta Ratnakara vault

That will tell us everything about the migration path and how much structure you already have to work with.

---

*Swaraalaya — ಸ್ವರಾಲಯ — స్వరాలయ — स्वरालय*
*The abode of swaras.*
