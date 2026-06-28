/**
 * stream.js — Live data stream, pause/resume, and KPI updates
 * AutoDeploy Dashboard
 */

const elKpiRows    = () => document.getElementById('kpiRows');
const elKpiRobots  = () => document.getElementById('kpiRobots');
const elKpiSavings = () => document.getElementById('kpiSavings');

let streamTimer = null;

/**
 * Update the KPI strip values.
 */
function updateKPI() {
  elKpiRows().textContent    = fmtNumber(kpiTotalRows);
  elKpiRobots().textContent  = fmtNumber(kpiRobotsSum);
  elKpiSavings().textContent = fmtCurrency(kpiSavingsSum);
}

/**
 * Seed initial data (60 rows) before starting the stream.
 */
function seedData() {
  for (let i = 0; i < 60; i++) {
    const row = generateRow();
    allData.push(row);
    kpiTotalRows++;
    kpiRobotsSum  += row.robots_deployed;
    kpiSavingsSum += row.annual_savings_usd;
  }
  rebuildView();
  updateKPI();
  populateDropdowns();
}

/**
 * Ingest a single row into allData and rebuild view.
 * @param {Object} row
 */
function ingestRow(row) {
  allData.unshift(row);
  if (allData.length > MAX_ROWS) allData.length = MAX_ROWS;
  rebuildView();
}

/**
 * Start the live stream interval.
 * KPI counters keep ticking even when paused; rows are buffered.
 */
function startStream() {
  clearInterval(streamTimer);
  streamTimer = setInterval(() => {
    const row = generateRow();

    // KPI always ticks
    kpiTotalRows++;
    kpiRobotsSum  += row.robots_deployed;
    kpiSavingsSum += row.annual_savings_usd;
    updateKPI();

    if (isPaused) {
      pauseQueue.push(row);
      document.getElementById('queueBadge').textContent = '+' + pauseQueue.length;
      return;
    }
    ingestRow(row);
  }, TICK_MS);
}

/**
 * Flush all buffered rows into allData in chronological order.
 */
function flushQueue() {
  if (pauseQueue.length === 0) return;
  const batch = pauseQueue.splice(0);
  batch.forEach(r => allData.unshift(r));
  if (allData.length > MAX_ROWS) allData.length = MAX_ROWS;
  pauseQueue = [];
  document.getElementById('queueBadge').textContent = '+0';
  rebuildView();
}
