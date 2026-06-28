/**
 * export.js — CSV export via Web Worker
 * AutoDeploy Dashboard
 *
 * Offloads CSV serialization to a Worker to keep the UI thread free.
 * Falls back to synchronous export if Worker API is unavailable.
 */

/**
 * Trigger a file download in the browser.
 * @param {string} csv  - CSV string content
 * @param {string} filename
 */
function triggerDownload(csv, filename) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
}

/**
 * Synchronous fallback CSV export (used if Worker creation fails).
 * @param {Object[]} rows
 * @param {string[]} cols
 * @param {string}   ts - timestamp string for filename
 */
function fallbackExport(rows, cols, ts) {
  setTimeout(() => {
    let csv = cols.join(',') + '\n';
    rows.forEach(row => {
      csv += cols.map(col => {
        let val = String(row[col] ?? '');
        if (val.includes(',') || val.includes('"') || val.includes('\n')) {
          val = '"' + val.replace(/"/g, '""') + '"';
        }
        return val;
      }).join(',') + '\n';
    });
    triggerDownload(csv, `autodeploy-${ts}.csv`);
  }, 0);
}

/**
 * Export currently filtered + sorted rows as a CSV file.
 * Uses an inline Blob Worker for non-blocking serialization.
 */
function exportCSV() {
  applyFilterSort();
  const rows = filteredData.slice();
  const cols = ALL_COLS;
  const ts   = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

  const workerCode = `
    self.onmessage = function(e) {
      const { rows, columns } = e.data;
      let csv = columns.join(',') + '\\n';
      rows.forEach(function(row) {
        csv += columns.map(function(col) {
          var val = String(row[col] !== undefined ? row[col] : '');
          if (val.indexOf(',') !== -1 || val.indexOf('"') !== -1 || val.indexOf('\\n') !== -1)
            val = '"' + val.replace(/"/g, '""') + '"';
          return val;
        }).join(',') + '\\n';
      });
      self.postMessage(csv);
    };
  `;

  try {
    const blob   = new Blob([workerCode], { type: 'application/javascript' });
    const wUrl   = URL.createObjectURL(blob);
    const worker = new Worker(wUrl);
    worker.onmessage = e => {
      triggerDownload(e.data, `autodeploy-${ts}.csv`);
      worker.terminate();
      URL.revokeObjectURL(wUrl);
    };
    worker.onerror = () => {
      worker.terminate();
      URL.revokeObjectURL(wUrl);
      fallbackExport(rows, cols, ts);
    };
    worker.postMessage({ rows, columns: cols });
  } catch (e) {
    fallbackExport(rows, cols, ts);
  }
}
