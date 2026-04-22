/**
 * ConfirmationPage POM (Final Checkout Step)
 * REQ-004: Checkout – Final Confirmation
 *
 * Selectors verified against live site via selector audit.
 */
class ConfirmationPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Country typeahead
    this.countryInput = page.locator('.form-group input[placeholder="Select Country"]');
    this.countryDropdown = page.locator('.suggestions ul li');

    // Terms & Conditions checkbox
    this.termsCheckbox = page.locator('input[type="checkbox"]');

    // Submit / Proceed button
    this.proceedBtn = page.locator('.action__submit');

    // Success confirmation
    // The thank-you page contains an h1 with class hero-primary
    this.successMessage = page.locator('h1.hero-primary');
    this.orderConfirmationText = page.locator('.em-spacer-1 .ng-star-inserted');
  }

  async waitForLoad() {
    await this.page.waitForLoadState('domcontentloaded');
    await this.countryInput.waitFor({ state: 'visible', timeout: 20000 });
  }

  async selectCountry(country) {
    await this.countryInput.fill(country);
    await this.page.waitForTimeout(700);
    const firstOption = this.countryDropdown.first();
    await firstOption.waitFor({ state: 'visible', timeout: 8000 });
    await firstOption.click();
  }

  async acceptTerms() {
    await this.termsCheckbox.waitFor({ state: 'visible', timeout: 8000 });
    const isChecked = await this.termsCheckbox.isChecked();
    if (!isChecked) {
      await this.termsCheckbox.check();
    }
  }

  async clickProceed() {
    await this.proceedBtn.waitFor({ state: 'visible', timeout: 8000 });
    await this.proceedBtn.click();
    await this.page.waitForTimeout(2000);
  }

  async isSuccessVisible() {
    try {
      await this.successMessage.waitFor({ state: 'visible', timeout: 12000 });
      return true;
    } catch {
      return false;
    }
  }

  async getSuccessMessageText() {
    try {
      return await this.successMessage.textContent();
    } catch {
      return '';
    }
  }

  async getOrderConfirmationText() {
    try {
      return await this.orderConfirmationText.textContent();
    } catch {
      return '';
    }
  }
}

module.exports = { ConfirmationPage };
