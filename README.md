# AutoDeploy — Automation Deployment Dashboard

A real-time dashboard for monitoring enterprise automation deployments.  
Built with **vanilla HTML/CSS/JS** — zero dependencies, zero build steps.

---

## Features

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Live KPI Strip** | Total rows, robots deployed, and cumulative savings update every 200 ms |
| 2 | **Financial Formatting** | All currency values sanitized to 2 decimal places with locale-aware formatting |
| 3 | **Alert Flash** | Rows with `Failed` status or negative ROI trigger a red CSS flash animation |
| 4 | **Column Sorting** | Click any column header to sort; Shift+click for multi-column sort |
| 5 | **Pause / Resume** | Pause the live stream; rows buffer in memory and flush seamlessly on resume |
| 6 | **Layout Persistence** | Show/hide KPI strip, filter bar, and data grid — saved to `localStorage` |
| 7 | **Categorical Filters** | Dropdown filters for Automation Type, Department, Industry, and Status |
| 8 | **Virtual DOM Grid** | Only visible rows rendered — handles 500+ rows at 200 ms ticks without jank |
| 9 | **Multi-column Sort** | Shift+click columns to add secondary/tertiary sort levels |
| 10 | **Fuzzy Search** | Multi-token partial search across Project, Company, Partner, and Country fields |
| 11 | **Row Inspector** | Pause stream → click any row to open a detailed metrics panel with progress bars |
| 12 | **CSV Export** | Exports filtered + sorted data via a Web Worker (non-blocking), with sync fallback |

---

## Project Structure

```
Hackathon/
├── index.html          # HTML shell — layout + script tags
├── css/
│   └── style.css       # All styles (dark theme, grid, animations, inspector)
├── js/
│   ├── config.js       # Constants, lookup data, data generation, number formatting
│   ├── state.js        # Central mutable application state
│   ├── filters.js      # Fuzzy search, categorical filters, multi-column sort
│   ├── grid.js         # Virtual DOM rendering, row builder, alert flash
│   ├── stream.js       # Live data stream, KPI updates, pause queue
│   ├── inspector.js    # Row detail panel with progress bars
│   ├── export.js       # CSV export via Web Worker
│   └── main.js         # Event wiring, layout persistence, app bootstrap
└── README.md
```

---

## How to Run

Just open `index.html` in any modern browser — no server needed.

```bash
# Or serve it locally
npx serve .
```

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Pause / Resume stream |
| `Escape` | Close inspector or layout panel |

---

## Tech Stack

- **HTML5** — semantic markup
- **CSS3** — custom properties, keyframe animations, flexbox grid
- **Vanilla JS (ES6+)** — no frameworks, no bundlers
- **Web Workers API** — non-blocking CSV export
- **requestAnimationFrame** — smooth 60 fps rendering
- **localStorage** — layout state persistence
