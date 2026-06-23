# 72 Melakarta Explorer — Information Architecture for Obsidian

## Goal

Present the 72 Melakarta rāgas through multiple complementary views rather than a single static chart.

The same dataset should be reorganized dynamically based on different musical relationships, allowing learners to discover patterns naturally.

---

# Navigation Pills

Suggested CSS pill navigation:

```html
<div class="melakarta-pills">
  <span class="pill">All</span>
  <span class="pill">Chakra</span>
  <span class="pill">Madhyama</span>
  <span class="pill">Ri-Ga</span>
  <span class="pill">Dha-Ni</span>
  <span class="pill">Swaras</span>
  <span class="pill">Number</span>
  <span class="pill">Mnemonic</span>
  <span class="pill">Similarity</span>
</div>
```

---

# 1. Chakra View (Traditional Organization)

The most familiar representation.

## Chakras

| Chakra | Melakarta Numbers |
| ------ | ----------------- |
| Indu   | 1–6               |
| Netra  | 7–12              |
| Agni   | 13–18             |
| Veda   | 19–24             |
| Bana   | 25–30             |
| Rutu   | 31–36             |
| Rishi  | 37–42             |
| Vasu   | 43–48             |
| Brahma | 49–54             |
| Disi   | 55–60             |
| Rudra  | 61–66             |
| Aditya | 67–72             |

### Example Layout

```text
Indu
 ├─ 1 Kanakangi
 ├─ 2 Ratnangi
 └─ ...

Netra
 ├─ 7 Senavati
 └─ ...
```

### Educational Value

* Traditional organization
* Familiar to most Carnatic students
* Easy memorization of rāga numbering

---

# 2. Madhyama View

One of the most useful filters.

## Grouping

### M1 — Śuddha Madhyama

Melakarta 1–36

### M2 — Prati Madhyama

Melakarta 37–72

### Symmetry

```text
1 ↔ 37
2 ↔ 38
3 ↔ 39
...
36 ↔ 72
```

### Example Pairing

```text
15 Mayamalavagowla ↔ 51 Kamavardhini
22 Kharaharapriya ↔ 58 Gourimanohari
28 Harikambhoji ↔ 64 Vachaspathi
```

### Educational Value

* Demonstrates Melakarta symmetry
* Highlights M1/M2 counterparts
* Simplifies learning relationships

---

# 3. Ri–Ga Combination View

Group Melakartas according to their Ri-Ga structure.

## Categories

```text
R1 G1
R1 G2
R1 G3
R2 G2
R2 G3
R3 G3
```

### Example

```text
R1 G1
 ├─ 1
 ├─ 7
 ├─ 13
 ├─ 19
 ├─ 25
 └─ 31
```

### Educational Value

* Reveals the first-half construction logic
* Makes Melakarta design easier to understand

---

# 4. Dha–Ni Combination View

Group Melakartas according to their Dha-Ni structure.

## Categories

```text
D1 N1
D1 N2
D1 N3
D2 N2
D2 N3
D3 N3
```

### Educational Value

* Reveals the second-half construction logic
* Complements Ri-Ga grouping

---

# 5. Swara Filter View

Interactive filtering by individual swaras.

## Filter Options

```text
R1 R2 R3

G1 G2 G3

M1 M2

D1 D2 D3

N1 N2 N3
```

### Example Query

```text
M2 + G3 + N3
```

Display all matching Melakartas.

### Educational Value

* Fast exploration
* Powerful learning tool
* Encourages pattern discovery

---

# 6. Katapayadi View

Group according to Katapayadi numbering.

## Possible Views

### By Tens

```text
1x
2x
3x
4x
5x
6x
7x
```

### By Katapayadi Letter Groups

```text
Ka Group
Cha Group
Ta Group
Tha Group
Pa Group
Ya Group
Sha Group
```

### Educational Value

* Useful for examinations
* Strengthens Katapayadi understanding

---

# 7. Melakarta Pair View

Show M1/M2 counterparts side-by-side.

## Examples

```text
15 Mayamalavagowla
51 Kamavardhini

22 Kharaharapriya
58 Gourimanohari

28 Harikambhoji
64 Vachaspathi
```

### Educational Value

* Reveals structural relationships
* Encourages comparative learning

---

# 8. Similarity View

Show related rāgas.

## Example

```text
Kharaharapriya

Nearest:
✓ Abheri
✓ Sriranjani
✓ Madhyamavati
✓ Devagandhari
✓ Kanada
```

## Alternative View

```text
Harikambhoji

Parent of:
✓ Khamas
✓ Mohanam
✓ Surati
✓ Yadukulakambhoji
```

### Educational Value

* Connects Melakarta and Janya worlds
* Useful for practical musicians

---

# 9. Janya Count View

Rank Melakartas by associated Janya rāgas.

## Example

```text
Harikambhoji            180+
Dheerasankarabharanam  170+
Kharaharapriya         160+
Mechakalyani           150+
```

### Educational Value

* Shows practical influence
* Highlights major parent rāgas

---

# 10. Swara Matrix View

A structural view of the Melakarta system.

## M1 Matrix

```text
          D1N1 D1N2 D1N3 D2N2 D2N3 D3N3

R1G1        1    2    3    4    5    6
R1G2        7    8    9   10   11   12
R1G3       13   14   15   16   17   18
R2G2       19   20   21   22   23   24
R2G3       25   26   27   28   29   30
R3G3       31   32   33   34   35   36
```

Repeat the same structure for M2 (37–72).

### Educational Value

* Reveals the mathematical design of the Melakarta scheme
* Excellent for advanced learners
* Best representation of the underlying system

---

# Recommended Learning Sequence

For maximum educational value:

1. Chakra View
2. Madhyama View
3. Ri-Ga View
4. Dha-Ni View
5. Swara Filters
6. Melakarta Pairs
7. Similarity Network
8. Janya Count
9. Katapayadi View
10. Swara Matrix

---

# Design Principle

The same 72 Melakartas should never be duplicated across multiple pages.

Instead:

* Maintain one authoritative dataset.
* Change only the grouping and visualization.
* Allow learners to switch perspectives instantly.
* Use pill-based navigation for quick exploration.
* Emphasize pattern discovery rather than memorization.

The goal is not merely to display the 72 Melakartas but to reveal the structure hidden within them.
