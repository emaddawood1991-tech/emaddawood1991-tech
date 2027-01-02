Done. Added the filtered total element:

### Changes Made

**index.html** (line 40-43)
- Added `<div id="filtered-total">` with label "Filtered total" and value span

**styles.css**
- Added `.filtered-total-box` styling (background box below filter dropdown)
- Added `.filtered-total-label` and `.filtered-total-value` styles

**app.js**
- Added `renderFilteredTotal()` function (computes sum of filtered expenses)
- Called in `renderAll()` (initial load, add/delete)
- Called in `handleFilterChange()` (filter updates)

### Behavior
- Shows sum of currently visible expenses
- When "All Categories" selected → equals total expenses
- When a category is filtered → shows only that category's sum
- Updates immediately on filter change, add, or delete