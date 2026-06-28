/**
 * inspector.js — Row detail inspector panel
 * AutoDeploy Dashboard
 *
 * Opens on row click when stream is paused. Shows full metrics
 * with progress bars and an alert banner for Failed/negative-ROI rows.
 */

/**
 * Open the inspector panel for a given row.
 * @param {Object} row
 */
function openInspector(row) {
  document.getElementById('inspProjectName').textContent = row.project_name;
  document.getElementById('inspSubtitle').textContent =
    `ID #${row.id}  ·  ${row.company_id}  ·  ${row.country}  ·  ${row.implementation_partner}`;
  document.getElementById('inspectorBody').innerHTML = buildInspectorHTML(row);
  document.getElementById('inspectorBackdrop').classList.add('open');
}

/**
 * Build the full inspector HTML for a row.
 * @param {Object} r - row data
 * @returns {string} HTML string
 */
function buildInspectorHTML(r) {
  /**
   * Render a thin progress bar.
   * @param {number} val
   * @param {number} max
   * @param {string} color - CSS color
   * @returns {string}
   */
  function bar(val, max, color) {
    const pct = Math.min(100, Math.max(0, (val / max) * 100)).toFixed(1);
    return `<div class="insp-progress">
              <div class="insp-progress-fill" style="width:${pct}%;background:${color}"></div>
            </div>`;
  }

  const roiColor = r.roi_percent < 0
    ? 'var(--red)'
    : r.roi_percent < 10
      ? 'var(--yellow)'
      : 'var(--green)';

  const alertNote = (r.project_status === 'Failed' || r.roi_percent < 0)
    ? `<div style="background:rgba(239,68,68,.15);border:1px solid var(--red);border-radius:8px;
                   padding:10px 14px;margin-bottom:16px;font-size:12px;color:var(--red);">
        ⚠️ <strong>Alert:</strong>
        ${r.project_status === 'Failed' ? 'Project status is Failed.' : ''}
        ${r.roi_percent < 0 ? 'Negative ROI detected.' : ''}
       </div>`
    : '';

  return `
    ${alertNote}

    <div class="insp-section">
      <div class="insp-section-title">🏷 Identity</div>
      <div class="insp-grid">
        <div class="insp-field">
          <div class="insp-field-label">Row ID</div>
          <div class="insp-field-value" style="color:var(--muted)">#${r.id}</div>
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Project Name</div>
          <div class="insp-field-value" style="color:var(--blue)">${r.project_name}</div>
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Company ID</div>
          <div class="insp-field-value">${r.company_id}</div>
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Country</div>
          <div class="insp-field-value">${r.country}</div>
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Partner</div>
          <div class="insp-field-value">${r.implementation_partner}</div>
        </div>
      </div>
    </div>

    <div class="insp-section">
      <div class="insp-section-title">🏭 Classification</div>
      <div class="insp-grid">
        <div class="insp-field">
          <div class="insp-field-label">Status</div>
          <div class="insp-field-value">
            <span class="badge badge-${r.project_status}">${r.project_status}</span>
          </div>
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Automation Type</div>
          <div class="insp-field-value" style="font-size:13px">${r.automation_type}</div>
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Department</div>
          <div class="insp-field-value" style="font-size:13px">${r.department}</div>
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Industry</div>
          <div class="insp-field-value" style="font-size:13px">${r.industry}</div>
        </div>
      </div>
    </div>

    <div class="insp-section">
      <div class="insp-section-title">💰 Financial Metrics</div>
      <div class="insp-grid">
        <div class="insp-field">
          <div class="insp-field-label">Budget USD</div>
          <div class="insp-field-value" style="color:var(--yellow);font-size:13px">${fmtCurrency(r.budget_usd)}</div>
          ${bar(r.budget_usd, 5000000, '#f59e0b')}
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Annual Savings USD</div>
          <div class="insp-field-value" style="color:var(--green);font-size:13px">${fmtCurrency(r.annual_savings_usd)}</div>
          ${bar(r.annual_savings_usd, 5000000, '#10b981')}
        </div>
        <div class="insp-field">
          <div class="insp-field-label">ROI %</div>
          <div class="insp-field-value" style="color:${roiColor}">${fmtROI(r.roi_percent)}</div>
          ${bar(Math.abs(r.roi_percent), 100, roiColor)}
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Robots Deployed</div>
          <div class="insp-field-value" style="color:var(--blue)">${fmtNumber(r.robots_deployed)}</div>
          ${bar(r.robots_deployed, 200, '#3b82f6')}
        </div>
        <div class="insp-field">
          <div class="insp-field-label">Employee Hours Saved</div>
          <div class="insp-field-value" style="color:var(--green)">${fmtNumber(r.employee_hours_saved)}</div>
          ${bar(r.employee_hours_saved, 50000, '#10b981')}
        </div>
      </div>
    </div>`;
}
