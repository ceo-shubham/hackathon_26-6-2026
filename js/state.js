/**
 * state.js — Central application state
 * AutoDeploy Dashboard
 */

/** Master data array (capped at MAX_ROWS) */
let allData = [];

/** Currently visible/filtered + sorted rows */
let filteredData = [];

/** Multi-column sort state: [{col, dir}] */
let sortState = [];

/** Fuzzy search text */
let filterText = '';

/** Categorical dropdown filters */
let catFilters = {
  automation_type: '',
  department: '',
  industry: '',
  project_status: ''
};

/** Whether the live stream is paused */
let isPaused = false;

/** Rows buffered while stream is paused */
let pauseQueue = [];

/** rAF scheduling flag — prevents duplicate frames */
let rafScheduled = false;

// KPI running totals
let kpiTotalRows  = 0;
let kpiRobotsSum  = 0;
let kpiSavingsSum = 0;
