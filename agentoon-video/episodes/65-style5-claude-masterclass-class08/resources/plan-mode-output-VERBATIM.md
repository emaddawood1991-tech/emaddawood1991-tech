Here's the implementation plan for approval:

---

## Business Expense Dashboard - Implementation Plan

### Context

Build a responsive business expense dashboard as a standalone HTML/CSS/JS application. The user needs to track expenses by category, visualize spending patterns, and manage entries—all stored locally without any server dependencies. Must work on mobile (390px minimum) and desktop.

### Architecture

**Three files only** (per CLAUDE.md):
- `index.html` — structure + inline SVG chart
- `styles.css` — mobile-first responsive styles  
- `app.js` — data management, rendering, chart logic

**Categories:** Travel, Meals, Office Supplies, Software, Marketing, Utilities, Other

### Key Components

| Component | Description |
|-----------|-------------|
| Summary Cards | Total expenses, this month, category count |
| Category Filter | Dropdown to filter list and chart |
| Bar Chart | Horizontal bars showing spending by category (SVG) |
| Add Form | Description, amount, category, date inputs |
| Expense Table | Sortable list with delete buttons |

### Chart Approach (following dataviz skill)

- **Form:** Horizontal bar chart — best for comparing category totals
- **Color:** Validated 8-slot categorical palette with fixed assignment (color follows entity, never rank)
- **Marks:** 4px rounded ends, 2px gaps, direct value labels
- **Interaction:** Hover tooltip with exact amount
- **Accessibility:** ARIA labels, category name + value labeled (not color-alone)

### Sample Data

8 fictional expenses labeled "Sample data" in the header:
- Travel: Flight to Chicago ($450), Uber ($45)
- Meals: Client lunch ($85), Team dinner ($220)
- Office Supplies: Printer paper ($32)
- Software: Adobe subscription ($55)
- Marketing: Google Ads ($200)
- Utilities: Electric bill ($180)

### Verification After Build

1. Open at 390px width — no horizontal overflow
2. Add expense → refresh → data persists
3. Filter by category → list + chart update
4. Delete expense → totals recalculate, chart updates
5. "Sample data" badge visible

---

**Ready to implement when you approve.** Any changes you'd like to the plan?