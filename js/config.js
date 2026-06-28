/**
 * config.js — Constants, lookup tables, and data generation
 * AutoDeploy Dashboard
 */

const ROW_HEIGHT = 44;
const MAX_ROWS   = 500;
const TICK_MS    = 200;    // stream interval in ms
const POOL_EXTRA = 6;      // virtual scroll buffer rows above/below viewport

const AUTOMATION_TYPES = ['RPA', 'Cobots', 'AI-Vision', 'ML-Pipeline', 'Process Mining', 'Digital Twin'];
const DEPARTMENTS      = ['Finance', 'Operations', 'HR', 'Supply Chain', 'IT', 'Legal', 'Marketing'];
const INDUSTRIES       = ['Manufacturing', 'Financial Services', 'Healthcare', 'Retail', 'Logistics', 'Cloud', 'Energy'];
const COUNTRIES        = ['US', 'UK', 'IN', 'DE', 'JP', 'BR', 'CN', 'AU', 'FR', 'SG'];
const PARTNERS         = ['Tata', 'Infosys', 'Accenture', 'Deloitte', 'IBM', 'Wipro', 'Capgemini', 'HCL'];
const STATUSES         = ['Completed', 'Completed', 'Active', 'Active', 'Failed', 'OnHold', 'Planning'];
const PROJECT_PREFIXES = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Sigma', 'Omega', 'Zeta', 'Phi', 'Theta', 'Kappa'];

const SORTABLE_COLS = ['budget_usd', 'roi_percent', 'employee_hours_saved', 'robots_deployed', 'annual_savings_usd'];
const FUZZY_COLS    = ['project_name', 'company_id', 'implementation_partner', 'country'];
const ALL_COLS      = [
  'id', 'project_name', 'company_id', 'project_status', 'automation_type',
  'department', 'industry', 'country', 'implementation_partner', 'robots_deployed',
  'budget_usd', 'annual_savings_usd', 'roi_percent', 'employee_hours_saved'
];

// ── ID counter (shared across modules via window) ──
let idCounter = 1000;

/**
 * Generate a single random automation deployment row.
 * @returns {Object} row data object
 */
function generateRow() {
  const status   = STATUSES[Math.floor(Math.random() * STATUSES.length)];
  const robots   = Math.floor(Math.random() * 200 + 1);
  const budget   = +(Math.random() * 4900000 + 100000).toFixed(2);
  const savings  = +(Math.random() * budget * 0.8).toFixed(2);
  // ~7% chance of negative ROI to trigger alert flash
  const roiRaw   = Math.random() < 0.07
    ? -(Math.random() * 30).toFixed(2)
    : +((savings / budget) * 100).toFixed(2);
  const roi      = +Number(roiRaw).toFixed(2);
  const hrs      = +(Math.random() * 50000 + 100).toFixed(0);
  const partner  = PARTNERS[Math.floor(Math.random() * PARTNERS.length)];
  const country  = COUNTRIES[Math.floor(Math.random() * COUNTRIES.length)];
  const prefix   = PROJECT_PREFIXES[Math.floor(Math.random() * PROJECT_PREFIXES.length)];
  const dept     = DEPARTMENTS[Math.floor(Math.random() * DEPARTMENTS.length)];
  const ind      = INDUSTRIES[Math.floor(Math.random() * INDUSTRIES.length)];
  const autoType = AUTOMATION_TYPES[Math.floor(Math.random() * AUTOMATION_TYPES.length)];
  const companyNum = Math.floor(Math.random() * 9000 + 1000);

  return {
    id: idCounter++,
    project_name: prefix + '-' + String(Math.floor(Math.random() * 900 + 100)),
    company_id: partner.substring(0, 3).toUpperCase() + companyNum,
    project_status: status,
    automation_type: autoType,
    department: dept,
    industry: ind,
    country,
    implementation_partner: partner,
    robots_deployed: robots,
    budget_usd: budget,
    annual_savings_usd: savings,
    roi_percent: roi,
    employee_hours_saved: +hrs,
  };
}

// ── Financial Formatting Utilities ──

/**
 * Format a number as USD currency string.
 * @param {number} v
 * @returns {string}
 */
function fmtCurrency(v) {
  const n = Number(v);
  if (!isFinite(n)) return '$0.00';
  return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Format a number as ROI percentage string, clamped to 2 decimal places.
 * @param {number} v
 * @returns {string}
 */
function fmtROI(v) {
  const n = Number(v);
  if (!isFinite(n)) return '0.00%';
  return n.toFixed(2) + '%';
}

/**
 * Format a number with locale-aware thousand separators.
 * @param {number} v
 * @returns {string}
 */
function fmtNumber(v) {
  return Number(v).toLocaleString('en-US');
}
