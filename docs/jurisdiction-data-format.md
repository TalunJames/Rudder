# Jurisdiction Data Format — Research Team Guide

This document describes the JSON format for the Fog Signal tradeshow kiosk. Each jurisdiction you research becomes one object in a single file. When the file is ready, it can be uploaded via **Admin → Data manager** on the kiosk device (no rebuild required).

**Live reference:** `public/data/jurisdictions.json`

---

## Root file shape

Either format works:

**Recommended (with metadata):**

```json
{
  "show": "CSBA 2026",
  "note": "Optional note for your team",
  "entities": []
}
```

**Also accepted:** a raw array of jurisdiction objects (no wrapper).

---

## Per-jurisdiction template

Copy this skeleton and fill in your research. This is the minimum that **imports cleanly** and **powers the dashboard**:

```json
{
  "id": "long-beach-ca",
  "type": "city",
  "name": "City of Long Beach",
  "state": "CA",
  "county": "Los Angeles County",
  "population": 451307,
  "households": 165791,
  "medianHomeValue": 712000,
  "assessedValuation": 58400000000,
  "nextElection": "Nov 2026",
  "current": {
    "generalFundRevenue": 695000000,
    "revenuePerCapita": 1540,
    "propertyTaxRate": 1.156,
    "salesTaxRate": 10.25,
    "recentMeasures": [
      {
        "year": 2022,
        "name": "Measure US — Oil severance",
        "result": "PASS",
        "yes": 56.4
      }
    ]
  },
  "potential": {
    "parcelTax": {
      "rate": 96,
      "parcels": 96400,
      "gross": 9254400,
      "modeledSupport": 64
    },
    "gobond": {
      "amount": 250000000,
      "rate": 18.5,
      "modeledSupport": 62
    },
    "saleTax": {
      "increment": 0.25,
      "gross": 19600000,
      "modeledSupport": 58
    },
    "comps": []
  }
}
```

---

## Required fields (import fails without these)

| Field | Type | Notes |
|-------|------|-------|
| `id` | string | Unique slug, e.g. `"long-beach-ca"`. **Duplicates block the entire import.** |
| `type` | string | Exactly one of: `city`, `school`, `county`, `special`, `college` |
| `name` | string | Display name, e.g. `"City of Long Beach"` |
| `state` | string | Two-letter code, e.g. `"CA"` (used in kiosk search) |
| `current` | object | Must include `recentMeasures` as an array (can be empty `[]`) |
| `potential` | object | Must include `parcelTax`, `gobond`, and `saleTax` objects |

---

## `recentMeasures[]`

Each ballot measure in the jurisdiction’s recent history. **List most recent first** — these drive win-odds scoring on the dashboard.

| Field | Type | Notes |
|-------|------|-------|
| `year` | number | e.g. `2022` — not `"2022"` |
| `name` | string | Include the word `"bond"` in the name if it is a bond measure (the engine uses this for bond-specific win odds) |
| `result` | string | Exactly `PASS`, `FAIL`, or `BOARD` |
| `yes` | number | Yes-vote percentage, e.g. `56.4` |

**Example:**

```json
"recentMeasures": [
  {
    "year": 2024,
    "name": "Measure J — TOT increase",
    "result": "PASS",
    "yes": 61.7
  },
  {
    "year": 2020,
    "name": "Measure A — $120M GO bond",
    "result": "FAIL",
    "yes": 61.2
  }
]
```

---

## `potential` — powers the dashboard

Each jurisdiction gets a win-odds read and recommended revenue path from this block. A jurisdiction only appears on the dashboard if **at least one tool** has both:

- `modeledSupport` greater than `0`, and  
- a valid sizing field (see table below)

If a tool is not viable for that jurisdiction, set it to zero — **do not omit the object**:

```json
"saleTax": { "increment": 0, "gross": 0, "modeledSupport": 0 }
```

### Revenue tools

| Tool key | Sizing field | `modeledSupport` | Units |
|----------|--------------|------------------|-------|
| `parcelTax` | `rate` **or** `gross` | 1–100 | `rate` = **$/parcel/year**. `gross` = total annual revenue in dollars. |
| `gobond` | `amount` | 1–100 | `amount` = bond principal in **dollars** (e.g. `250000000` for $250M) |
| `saleTax` | `increment` | 1–100 | `increment` = **percentage points** (e.g. `0.25` = +0.25%) |

`modeledSupport` is your modeled poll / support number as a percentage (e.g. `64` means 64%).

### Optional fields that improve household-cost math

| Field | Used for |
|-------|----------|
| `gobond.rate` | Annual cost per $100k assessed value (shown on median home) |
| `parcelTax.parcels` or top-level `parcels` | System can derive `gross` from `rate` if `gross` is omitted |
| `saleTax.gross` | Total annual revenue at the modeled increment |
| `medianHomeValue` | Bond household cost on the tax-impact slider |
| `assessedValuation` | System can estimate `gobond.rate` if omitted |
| `households` | System can estimate `saleTax.gross` if omitted |

---

## Passage thresholds (automatic — do not put in JSON)

The kiosk applies these when scoring win odds:

| Tool | City / county / special | School / college |
|------|-------------------------|------------------|
| GO bond | 66.7% | 55% (Prop 39) |
| Parcel tax | 66.7% | 66.7% |
| Sales tax | 50% + 1 | 50% + 1 |

---

## Fields by entity type

### Cities & counties

| Field | Notes |
|-------|-------|
| `population`, `households` | Demographics |
| `medianHomeValue`, `assessedValuation` | Bond cost calculations |
| `nextElection` | Display context, e.g. `"Nov 2026"` |
| `current.generalFundRevenue` | Optional context |
| `current.revenuePerCapita` | Optional context |
| `current.propertyTaxRate` | Optional — rate as decimal, e.g. `1.156` |
| `current.salesTaxRate` | Optional — combined rate, e.g. `10.25` |
| `current.perCapitaDebt` | Optional context |

### School districts

Use school-specific fields instead of city-style ones where applicable:

| Field | Notes |
|-------|-------|
| `enrollment` | Student count |
| `schools` | Number of schools |
| `current.revenuePerStudent` | Optional context |
| `current.perStudentDebt` | Optional context |
| `current.basicAidStatus` | Optional — `true` or `false` |
| `current.propertyTaxShare` | Optional — decimal, e.g. `0.34` |

### Special districts

| Field | Notes |
|-------|-------|
| `serviceArea` | Description of service territory |
| `parcels` | Parcel count (also used for parcel tax math) |

### Community colleges

| Field | Notes |
|-------|-------|
| `enrollment` | Student count |
| `campuses` | Number of campuses |

---

## `comps[]` — peer comparables

Optional but recommended for your records. Not displayed on the kiosk screen today; include for future use and internal reference.

```json
"comps": [
  {
    "jurisdiction": "Santa Monica",
    "measure": "Measure GS — Real estate transfer",
    "year": 2022,
    "result": "PASS",
    "yes": 53
  }
]
```

| Field | Type | Notes |
|-------|------|-------|
| `jurisdiction` | string | Peer agency name |
| `measure` | string | Measure name |
| `year` | number | Election year |
| `result` | string | e.g. `"PASS"` or `"FAIL"` |
| `yes` | number | Yes percentage |

Use `"comps": []` if you have none yet.

---

## Common mistakes (will cause import or dashboard issues)

1. **Numbers must be numbers** — `"64"` fails validation; `64` works.
2. **`type` is lowercase** — `"City"` fails; `"city"` works.
3. **`result` is uppercase** — `"Pass"` fails; `"PASS"` works.
4. **Every `id` must be unique** — one duplicate blocks the whole file.
5. **Do not omit tool objects** — use `modeledSupport: 0` for unavailable tools.
6. **At least one jurisdiction** in the file, with **at least one viable tool** per jurisdiction you want on the dashboard.

---

## Research checklist (per jurisdiction)

Use this when gathering data:

- [ ] Unique `id`, `name`, `type`, `state`
- [ ] 2–4 recent ballot measures: `year`, `name`, `result`, `yes`
- [ ] Modeled support % for each revenue tool (`modeledSupport`)
- [ ] Bond `amount`, parcel `rate`, sales `increment` at modeled capacity
- [ ] `medianHomeValue` and `assessedValuation` (for bond cost slider)
- [ ] `households` (cities) or `enrollment` (schools/colleges)
- [ ] Peer `comps` if available

---

## Delivery & upload

1. Combine all jurisdictions into one JSON file (`entities` array).
2. Validate JSON syntax (any JSON linter or editor).
3. At the tradeshow: open kiosk admin (5 taps top-left corner → PIN) → **Data manager** → **Upload JSON file**.
4. Review the validation report and win-odds preview table before attendees use the kiosk.

For questions about modeled support numbers or campaign strategy, coordinate with the Fog Signal strategy team — those values feed directly into what attendees see on screen.
