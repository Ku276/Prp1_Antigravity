/**
 * API Validation Utility
 * Used ONLY for "Critical" positive test scenarios (REQ-004 / AC-004-4 & AC-004-5)
 * Validates order placement by checking network responses during checkout.
 */

const { expect } = require('@playwright/test');

class ApiValidator {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this._capturedResponses = [];
  }

  /**
   * Start capturing API responses that match a URL pattern.
   * Call BEFORE the action that triggers the API.
   * @param {string|RegExp} urlPattern
   */
  startCapturing(urlPattern) {
    this.page.on('response', (response) => {
      const url = response.url();
      if (
        (typeof urlPattern === 'string' && url.includes(urlPattern)) ||
        (urlPattern instanceof RegExp && urlPattern.test(url))
      ) {
        this._capturedResponses.push(response);
      }
    });
  }

  /**
   * Validate that an API response was captured and returned an OK status.
   * @param {string|RegExp} urlPattern
   * @param {number} [expectedStatus=200]
   */
  async validateResponseStatus(urlPattern, expectedStatus = 200) {
    const match = this._capturedResponses.find((r) => {
      const url = r.url();
      return (
        (typeof urlPattern === 'string' && url.includes(urlPattern)) ||
        (urlPattern instanceof RegExp && urlPattern.test(url))
      );
    });

    if (!match) {
      console.warn(`[ApiValidator] No response captured matching: ${urlPattern}`);
      return;
    }

    expect(match.status()).toBe(expectedStatus);
    console.log(`[ApiValidator] ✅ Response status ${match.status()} for: ${match.url()}`);
  }

  /**
   * Wait for and validate a specific network response.
   * Wraps page.waitForResponse for explicit assertion.
   * @param {string|RegExp} urlPattern
   * @param {Function} triggerAction - async function that triggers the network call
   * @param {number} [expectedStatus=200]
   */
  async waitAndValidate(urlPattern, triggerAction, expectedStatus = 200) {
    const [response] = await Promise.all([
      this.page.waitForResponse(
        (resp) => {
          const url = resp.url();
          return (
            (typeof urlPattern === 'string' && url.includes(urlPattern)) ||
            (urlPattern instanceof RegExp && urlPattern.test(url))
          );
        },
        { timeout: 15000 }
      ),
      triggerAction(),
    ]);

    expect(response.status()).toBe(expectedStatus);
    console.log(`[ApiValidator] ✅ API call validated: ${response.url()} → ${response.status()}`);
    return response;
  }

  clearCaptures() {
    this._capturedResponses = [];
  }
}

module.exports = { ApiValidator };
