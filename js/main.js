/**
 * main.js — Event wiring, layout persistence, and app init
 * AutoDeploy Dashboard
 */

// ── Layout persistence (localStorage) ──────────────────

const LAYOUT_KEY = 'autoDeploy_layout_v1';

function applyVisibility(panel, visible) {
  const cb = document.getElementById('vis-' + panel);
  if (cb) cb.checked = visible;
  if (panel === 'kpi') {
    document.getElementById('kpiStrip').classList.toggle('hidden', !visible);
  } else if (panel === 'filters') {
    document.getElementById('filterBar').classList.toggle('hidden', !visible);
  } else if (panel === 'grid') {
    document.getElementById('gridWrapper').style.display = visible ? 'flex' : 'none';
  }
}

function saveLayout() {
  const state = {
    kpi:     document.getElementById('vis-kpi').checked,
    filters: document.getElementById('vis-filters').checked,
    grid:    document.getElementById('vis-grid').checked,
  };
  try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(state)); } catch (e) {}
}

function loadLayout() {
  try {
    const saved = JSON.parse(localStorage.getItem(LAYOUT_KEY));
    if (!saved) return;
    if (saved['kpi']     === false) applyVisibility('kpi',     false);
    if (saved['filters'] === false) applyVisibility('filters', false);
    if (saved['grid']    === false) applyVisibility('grid',    false);
  } catch (e) {}
}

// ── Pause / Resume ──────────────────────────────────────

const pauseBtn    = document.getElementById('pauseBtn');
const pauseBanner = document.getElementById('pauseBanner');

pauseBtn.addEventListener('click', () => {
  isPaused = !isPaused;
  pauseBtn.textContent = isPaused ? '▶ Resume' : '⏸ Pause';
  pauseBtn.classList.toggle('paused', isPaused);
  pauseBanner.style.display = isPaused ? 'block' : 'none';
  updateStatus();
  if (!isPaused) flushQueue();
  scheduleRender();
});

// ── Fuzzy search ────────────────────────────────────────

document.getElementById('filterInput').addEventListener('input', function () {
  filterText = this.value.trim();
  rebuildView();
});

// ── Categorical dropdown filters ────────────────────────

['filterAutomationType', 'filterDepartment', 'filterIndustry', 'filterStatus'].forEach(id => {
  document.getElementById(id).addEventListener('change', onCatFilterChange);
});

document.getElementById('clearFiltersBtn').addEventListener('click', () => {
  catFilters = { automation_type: '', department: '', industry: '', project_status: '' };
  ['filterAutomationType', 'filterDepartment', 'filterIndustry', 'filterStatus'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('filterInput').value = '';
  filterText = '';
  rebuildView();
});

// ── Column sort headers (click = single, shift+click = multi) ──

document.querySelectorAll('.th[data-col]').forEach(th => {
  th.addEventListener('click', e => {
    const col     = th.dataset.col;
    const isShift = e.shiftKey;
    if (!isShift) {
      const existing = sortState.find(s => s.col === col);
      if (!existing) {
        sortState = [{ col, dir: 'asc' }];
      } else if (existing.dir === 'asc') {
        sortState = [{ col, dir: 'desc' }];
      } else {
        sortState = [];
      }
    } else {
      const idx = sortState.findIndex(s => s.col === col);
      if (idx === -1) {
        sortState.push({ col, dir: 'asc' });
      } else if (sortState[idx].dir === 'asc') {
        sortState[idx].dir = 'desc';
      } else {
        sortState.splice(idx, 1);
      }
    }
    updateSortHeaders();
    rebuildView();
  });
});

// ── Visibility / layout panel ───────────────────────────

['vis-kpi', 'vis-filters', 'vis-grid'].forEach(id => {
  document.getElementById(id).addEventListener('change', function () {
    applyVisibility(id.replace('vis-', ''), this.checked);
    saveLayout();
  });
});

document.getElementById('toggleLayoutBtn').addEventListener('click', () => {
  document.getElementById('visPanel').classList.toggle('open');
});

// Close layout panel when clicking outside
document.addEventListener('click', e => {
  const vp = document.getElementById('visPanel');
  if (vp.classList.contains('open') && !vp.contains(e.target) && e.target.id !== 'toggleLayoutBtn') {
    vp.classList.remove('open');
  }
});

// Toggle filter bar shortcut button
document.getElementById('toggleFiltersBtn').addEventListener('click', () => {
  const fb     = document.getElementById('filterBar');
  const hidden = fb.classList.toggle('hidden');
  const cb     = document.getElementById('vis-filters');
  if (cb) cb.checked = !hidden;
  saveLayout();
});

// ── Row inspector (requires stream to be paused) ────────

const tt = document.getElementById('tooltip');

document.getElementById('gridRows').addEventListener('mouseover', () => {
  if (isPaused) {
    tt.textContent = '🔍 Click row to inspect';
    tt.style.color = '#10b981';
  } else {
    tt.textContent = '⏸ Pause stream to inspect rows';
    tt.style.color = '#f59e0b';
  }
  tt.style.display = 'block';
});
document.getElementById('gridRows').addEventListener('mouseleave', () => {
  tt.style.display = 'none';
});
document.getElementById('gridRows').addEventListener('mousemove', e => {
  tt.style.left = (e.clientX + 14) + 'px';
  tt.style.top  = (e.clientY - 30) + 'px';
});

document.getElementById('gridRows').addEventListener('click', e => {
  if (!isPaused) return;
  let node = e.target;
  while (node && node !== document.getElementById('gridRows')) {
    if (node.classList && node.classList.contains('row')) break;
    node = node.parentElement;
  }
  if (!node || !node.classList.contains('row')) return;
  const rowId = +node.dataset.rowId;
  const row   = allData.find(r => r.id === rowId) || filteredData.find(r => r.id === rowId);
  if (!row) return;
  openInspector(row);
});

document.getElementById('closeInspector').addEventListener('click', () => {
  document.getElementById('inspectorBackdrop').classList.remove('open');
});
document.getElementById('inspectorBackdrop').addEventListener('click', function (e) {
  if (e.target === this) this.classList.remove('open');
});

// ── CSV Export ──────────────────────────────────────────

document.getElementById('exportBtn').addEventListener('click', exportCSV);

// ── Virtual scroll re-render on scroll ──────────────────

document.getElementById('gridScroll').addEventListener('scroll', scheduleRender, { passive: true });

// ── Keyboard shortcuts ──────────────────────────────────

document.addEventListener('keydown', e => {
  // Space: toggle pause
  if (e.code === 'Space' && e.target === document.body) {
    e.preventDefault();
    pauseBtn.click();
  }
  // Escape: close modals
  if (e.code === 'Escape') {
    document.getElementById('visPanel').classList.remove('open');
    document.getElementById('inspectorBackdrop').classList.remove('open');
  }
});

// ── Bootstrap ───────────────────────────────────────────

loadLayout();
seedData();
startStream();
