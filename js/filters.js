/**
 * filters.js — Filter, sort, and fuzzy search logic
 * AutoDeploy Dashboard
 */

/**
 * Multi-token fuzzy match: all tokens must appear somewhere in str.
 * @param {string} str
 * @param {string} query
 * @returns {boolean}
 */
function fuzzyMatch(str, query) {
  if (!query) return true;
  const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
  const target = str.toLowerCase();
  return tokens.every(tok => target.includes(tok));
}

/**
 * Apply filterText, catFilters, and sortState to allData.
 * Writes result into filteredData.
 */
function applyFilterSort() {
  let d = allData.slice();

  // Multi-field fuzzy text search
  if (filterText) {
    d = d.filter(r => FUZZY_COLS.some(c => fuzzyMatch(String(r[c] ?? ''), filterText)));
  }

  // Categorical dropdown filters
  if (catFilters.automation_type) d = d.filter(r => r.automation_type === catFilters.automation_type);
  if (catFilters.department)      d = d.filter(r => r.department      === catFilters.department);
  if (catFilters.industry)        d = d.filter(r => r.industry        === catFilters.industry);
  if (catFilters.project_status)  d = d.filter(r => r.project_status  === catFilters.project_status);

  // Multi-column sort
  if (sortState.length > 0) {
    d.sort((a, b) => {
      for (const { col, dir } of sortState) {
        const av = a[col], bv = b[col];
        const cmp = typeof av === 'number'
          ? av - bv
          : String(av).localeCompare(String(bv));
        if (cmp !== 0) return dir === 'asc' ? cmp : -cmp;
      }
      return 0;
    });
  }

  filteredData = d;
}

/**
 * Populate the four categorical dropdown menus from allData.
 */
function populateDropdowns() {
  const types = [...new Set(allData.map(r => r.automation_type))].sort();
  const depts = [...new Set(allData.map(r => r.department))].sort();
  const inds  = [...new Set(allData.map(r => r.industry))].sort();
  const stats = [...new Set(allData.map(r => r.project_status))].sort();

  function fill(selId, vals) {
    const sel = document.getElementById(selId);
    const cur = sel.value;
    while (sel.options.length > 1) sel.remove(1);
    vals.forEach(v => { sel.appendChild(new Option(v, v)); });
    sel.value = cur;
  }

  fill('filterAutomationType', types);
  fill('filterDepartment',     depts);
  fill('filterIndustry',       inds);
  fill('filterStatus',         stats);
}

/**
 * Read values from dropdowns and update catFilters, then rebuild view.
 */
function onCatFilterChange() {
  catFilters.automation_type = document.getElementById('filterAutomationType').value;
  catFilters.department      = document.getElementById('filterDepartment').value;
  catFilters.industry        = document.getElementById('filterIndustry').value;
  catFilters.project_status  = document.getElementById('filterStatus').value;
  rebuildView();
}

/**
 * Update sort header indicators (badges + .sorted class).
 */
function updateSortHeaders() {
  document.querySelectorAll('.th[data-col]').forEach(th => {
    const col   = th.dataset.col;
    const entry = sortState.find(s => s.col === col);
    const idx   = sortState.findIndex(s => s.col === col);
    th.querySelectorAll('.sort-badge').forEach(b => b.remove());
    th.classList.remove('sorted');
    if (entry) {
      th.classList.add('sorted');
      const badge = document.createElement('span');
      badge.className   = 'sort-badge';
      badge.textContent = (sortState.length > 1 ? (idx + 1) : '') + (entry.dir === 'asc' ? '↑' : '↓');
      th.appendChild(badge);
    }
  });
}
