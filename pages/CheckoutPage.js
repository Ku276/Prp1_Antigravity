/**
 * CheckoutPage POM (Order Summary Step)
 * REQ-003: Checkout – Order Summary
 *
 * Selectors verified against live site via selector audit.
 * URL after navigating from cart: /seleniumPractise/#/cart
 */
class CheckoutPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Order table rows
    this.orderTable = page.locator('table');
    this.orderRows = page.locator('table tbody tr');

    // Total amount shown on summary page
    this.totalAmount = page.locator('.totAmt');

    // Promo code section
    this.promoCodeInput = page.locator('.promoCode');
    this.applyPromoBtn = page.locator('.promoBtn');
    this.promoMessage = page.locator('.promoInfo');
    this.discountedAmount = page.locator('.discountAmt');

    // Navigation to final confirmation
    this.placeOrderBtn = page.locator('button', { hasText: 'Place Order' });
  }

  async waitForLoad() {
    await this.page.waitForLoadState('domcontentloaded');
    // Wait for either the order table or the place order button
    await this.page.waitForSelector('table, button:has-text("Place Order")', { timeout: 20000 });
  }

  async getOrderRowCount() {
    return await this.orderRows.count();
  }

  async getTotalAmount() {
    try {
      const text = await this.totalAmount.textContent();
      return parseFloat(text.trim());
    } catch {
      return 0;
    }
  }

  async applyPromoCode(code) {
    await this.promoCodeInput.waitFor({ state: 'visible', timeout: 10000 });
    await this.promoCodeInput.fill(code);
    await this.applyPromoBtn.click();
    await this.page.waitForTimeout(1500);
  }

  async getPromoMessage() {
    try {
      await this.promoMessage.waitFor({ state: 'visible', timeout: 8000 });
      return await this.promoMessage.textContent();
    } catch {
      return '';
    }
  }

  async getDiscountedAmount() {
    try {
      const text = await this.discountedAmount.textContent();
      return parseFloat(text.trim());
    } catch {
      return 0;
    }
  }

  async placeOrder() {
    await this.placeOrderBtn.waitFor({ state: 'visible', timeout: 15000 });
    await this.placeOrderBtn.click();
    await this.page.waitForLoadState('domcontentloaded');
  }
}

module.exports = { CheckoutPage };
