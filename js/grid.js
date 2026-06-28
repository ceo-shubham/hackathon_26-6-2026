/**
 * grid.js — Virtual DOM grid rendering
 * AutoDeploy Dashboard
 *
 * Uses a fixed pool of DOM nodes repositioned via absolute top,
 * avoiding full innerHTML rewrites on every tick.
 */

/**
 * Trigger a CSS alert flash animation on a row node.
 * Removes itself after animation completes.
 * @param {HTMLElement} node
 */
function triggerAlertFlash(node) {
  node.classList.remove('alert-flash');
  void node.offsetWidth; // force reflow to restart animation
  node.classList.add('alert-flash');
  setTimeout(() => node.classList.remove('alert-flash'), 1700);
}

/**
 * Build the inner HTML string for a single data row.
 * @param {Object} r - row data
 * @returns {string} HTML string
 */
function buildRowHTML(r) {
  const roiClass = r.roi_percent < 0 ? 'val-bad' : r.roi_percent < 10 ? 'val-warn' : 'val-good';
  return [
    `<div class="cell cell-id" style="color:var(--muted)">#${r.id}</div>`,
    `<div class="cell cell-project_name" style="font-weight:600;color:var(--blue)" title="${r.project_name}">${r.project_name}</div>`,
    `<div class="cell cell-company_id" style="color:var(--muted)" title="${r.company_id}">${r.company_id}</div>`,
    `<div class="cell cell-project_status"><span class="badge badge-${r.project_status}">${r.project_status}</span></div>`,
    `<div class="cell cell-automation_type" style="font-size:10px">${r.automation_type}</div>`,
    `<div class="cell cell-department" style="font-size:10px">${r.department}</div>`,
    `<div class="cell cell-industry" style="font-size:10px">${r.industry}</div>`,
    `<div class="cell cell-country">${r.country}</div>`,
    `<div class="cell cell-implementation_partner" title="${r.implementation_partner}">${r.implementation_partner}</div>`,
    `<div class="cell cell-robots_deployed val-good" style="text-align:right">${fmtNumber(r.robots_deployed)}</div>`,
    `<div class="cell cell-budget_usd val-warn" style="text-align:right;font-size:10px">${fmtCurrency(r.budget_usd)}</div>`,
    `<div class="cell cell-annual_savings_usd val-good" style="text-align:right;font-size:10px">${fmtCurrency(r.annual_savings_usd)}</div>`,
    `<div class="cell cell-roi_percent ${roiClass}" style="text-align:right">${fmtROI(r.roi_percent)}</div>`,
    `<div class="cell cell-employee_hours_saved val-good" style="text-align:right">${fmtNumber(r.employee_hours_saved)}</div>`,
  ].join('');
}

/**
 * Schedule a virtual-scroll render via requestAnimationFrame.
 * Coalesces multiple calls within the same frame.
 */
function scheduleRender() {
  if (rafScheduled) return;
  rafScheduled = true;
  requestAnimationFrame(() => { rafScheduled = false; renderVirtualRows(); });
}

/**
 * Render only the rows visible in the viewport using absolute positioning.
 * Recycles DOM nodes by swapping content instead of full innerHTML rewrite.
 */
function renderVirtualRows() {
  const scroll  = document.getElementById('gridScroll');
  const inner   = document.getElementById('gridInner');
  const rowsEl  = document.getElementById('gridRows');
  const emptyEl = document.getElementById('emptyState');

  if (filteredData.length === 0) {
    inner.style.height = '0px';
    rowsEl.innerHTML   = '';
    emptyEl.classList.add('show');
    return;
  }
  emptyEl.classList.remove('show');

  const totalH     = filteredData.length * ROW_HEIGHT;
  inner.style.height = totalH + 'px';

  const containerH = scroll.clientHeight || 400;
  const scrollTop  = scroll.scrollTop;
  const visCount   = Math.ceil(containerH / ROW_HEIGHT) + POOL_EXTRA * 2;
  const startIdx   = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - POOL_EXTRA);
  const endIdx     = Math.min(filteredData.length, startIdx + visCount);
  const needed     = endIdx - startIdx;

  // Grow/shrink pool to exact count needed
  while (rowsEl.children.length > needed) rowsEl.removeChild(rowsEl.lastChild);
  while (rowsEl.children.length < needed) {
    const div = document.createElement('div');
    div.style.height     = ROW_HEIGHT + 'px';
    div.style.display    = 'flex';
    div.style.alignItems = 'center';
    div.style.position   = 'absolute';
    div.style.left       = '0';
    div.style.right      = '0';
    rowsEl.appendChild(div);
  }

  rowsEl.style.position = 'absolute';
  rowsEl.style.top  = '0';
  rowsEl.style.left = '0';
  rowsEl.style.right= '0';

  for (let i = 0; i < needed; i++) {
    const dataIdx = startIdx + i;
    const r       = filteredData[dataIdx];
    const node    = rowsEl.children[i];

    node.style.top    = (dataIdx * ROW_HEIGHT) + 'px';
    node.style.cursor = isPaused ? 'pointer' : 'default';

    const needsAlert = (r.project_status === 'Failed' || r.roi_percent < 0);
    const prevId     = node.dataset.rowId;

    if (prevId !== String(r.id)) {
      node.dataset.rowId = r.id;
      node.className     = 'row';
      node.innerHTML     = buildRowHTML(r);
      if (needsAlert) triggerAlertFlash(node);
    } else {
      if (needsAlert && !node.classList.contains('alert-flash')) {
        triggerAlertFlash(node);
      }
    }
  }
}

/**
 * Rebuild filteredData and schedule a render pass.
 */
function rebuildView() {
  applyFilterSort();
  updateStatus();
  scheduleRender();
}

/**
 * Update the live/paused status indicator in the toolbar.
 */
function updateStatus() {
  const el = document.getElementById('streamStatus');
  el.textContent = (isPaused ? '⏸ PAUSED' : '⬤ LIVE') + ' — ' + allData.length + ' rows';
  el.style.color = isPaused ? '#f59e0b' : '#10b981';
}
