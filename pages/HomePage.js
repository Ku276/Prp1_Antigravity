/**
 * HomePage POM
 * REQ-001: Search Functionality
 * REQ-002: Cart Management
 * REQ-005: Product Listing
 *
 * Selectors verified via live DOM audit on 2026-04-22.
 */
class HomePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // ── Search ───────────────────────────────────────────────────────────────
    this.searchInput = page.locator('input.search-keyword');

    // ── Products ─────────────────────────────────────────────────────────────
    this.allProducts = page.locator('div.product');
    this.productNames = page.locator('div.product h4.product-name');

    // ── No-results ───────────────────────────────────────────────────────────
    // Visible when search matches nothing
    this.noResultsDiv = page.locator('div.no-results');
    this.noResultsMessage = page.locator('div.no-results p');

    // ── Cart ─────────────────────────────────────────────────────────────────
    // Header cart icon
    this.cartIcon = page.locator('a.cart-icon');

    // Cart info badge – always in DOM, shows 0 when empty
    // Structure: .cart-info > table > tbody > tr > td(Items) | td(:) | td(<strong>0</strong>)
    this.cartItemCount = page.locator('.cart-info table tr:nth-child(1) td:nth-child(3) strong');

    // Cart preview panel – has .active class when open
    this.cartContainer = page.locator('div.cart-preview.active');

    // Proceed to checkout button inside active cart panel
    this.proceedToCheckoutBtn = page.locator('div.cart-preview.active div.action-block button');
  }

  async navigate() {
    await this.page.goto('');
    await this.page.waitForLoadState('domcontentloaded');
    await this.allProducts.first().waitFor({ state: 'visible', timeout: 30000 });
  }

  async searchProduct(term) {
    await this.searchInput.clear();
    await this.searchInput.fill(term);
    await this.page.waitForTimeout(800);
  }

  async clearSearch() {
    await this.searchInput.clear();
    await this.page.waitForTimeout(600);
  }

  async getProductCount() {
    return await this.allProducts.count();
  }

  async getVisibleProductNames() {
    const names = [];
    const count = await this.productNames.count();
    for (let i = 0; i < count; i++) {
      names.push(await this.productNames.nth(i).innerText());
    }
    return names;
  }

  /**
   * Add a product to cart by exact or partial product name.
   * @param {string} productName
   */
  async addProductToCartByName(productName) {
    const product = this.page.locator('div.product', {
      has: this.page.locator('h4.product-name', { hasText: productName }),
    });
    await product.locator('div.product-action button').click();
    await this.page.waitForTimeout(400);
  }

  /**
   * Set quantity for a product via its number input (if present).
   * @param {string} productName
   * @param {number} quantity
   */
  async setProductQuantity(productName, quantity) {
    const product = this.page.locator('div.product', {
      has: this.page.locator('h4.product-name', { hasText: productName }),
    });
    const qtyInput = product.locator('input[type="number"]');
    if (await qtyInput.count() > 0) {
      await qtyInput.fill(String(quantity));
    }
  }

  async openCart() {
    await this.cartIcon.click();
    await this.cartContainer.waitFor({ state: 'visible', timeout: 10000 });
  }

  /**
   * Returns the cart item count from the header badge.
   * Always present in DOM; returns 0 when no items added.
   */
  async getCartItemCount() {
    const text = await this.cartItemCount.textContent();
    return parseInt(text.trim(), 10);
  }

  async proceedToCheckout() {
    await this.proceedToCheckoutBtn.click();
    await this.page.waitForLoadState('domcontentloaded');
  }

  async getNoResultsText() {
    if (await this.noResultsMessage.count() > 0) {
      return await this.noResultsMessage.textContent();
    }
    return '';
  }

  async isNoResultsVisible() {
    return await this.noResultsDiv.isVisible();
  }
}

module.exports = { HomePage };
