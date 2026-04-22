/**
 * Allure Helper Utility
 * Centralizes all Allure label/annotation logic so test files stay clean.
 */

const { test } = require('@playwright/test');

/**
 * Apply standard Allure metadata to a test.
 * Call inside the test body.
 *
 * @param {object} options
 * @param {string} options.reqId        - Requirement ID from REQUIREMENTS.md (e.g. "REQ-001")
 * @param {string} options.tmsId        - Acceptance Criteria ID (e.g. "AC-001-1")
 * @param {string} options.description  - Human-readable test description
 * @param {string} options.severity     - 'blocker' | 'critical' | 'normal' | 'minor' | 'trivial'
 * @param {string} options.feature      - Feature name (e.g. "Search", "Cart", "Checkout")
 * @param {string} options.story        - User story (e.g. "Product Search by keyword")
 * @param {string[]} [options.tags]     - Additional tags
 */
async function applyAllureLabels({
  reqId,
  tmsId,
  description,
  severity = 'normal',
  feature,
  story,
  tags = [],
}) {
  await test.info().annotations.push(
    { type: 'requirement', description: reqId },
    { type: 'tms', description: tmsId },
    { type: 'description', description },
    { type: 'severity', description: severity },
    { type: 'feature', description: feature },
    { type: 'story', description: story },
    ...tags.map((tag) => ({ type: 'tag', description: tag }))
  );
}

/**
 * Create a named Allure step wrapper.
 * @param {string} stepName
 * @param {Function} fn
 */
async function allureStep(stepName, fn) {
  await test.step(stepName, fn);
}

module.exports = { applyAllureLabels, allureStep };
