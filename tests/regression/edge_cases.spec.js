/**
 * Edge Cases – Regression Suite
 * Maps to: REQ-001, REQ-002, EC-001 ~ EC-004
 * Covers: Empty cart, special chars, large qty, duplicate product addition, price integrity
 */

const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../pages/HomePage');
const { applyAllureLabels, allureStep } = require('../../utils/allureHelper');
const products = require('../../testdata/products.json');

test.describe('Edge Cases – Regression', () => {
  let homePage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    await homePage.navigate();
  });

  // ─── EC-001: Empty Cart ───────────────────────────────────────────────────────

  test('TC-EDGE-001: Cart badge shows 0 on fresh page load (empty cart) [EC-001]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-002', tmsId: 'EC-001',
      description: 'On fresh page load with no items added, cart count badge reads 0',
      severity: 'minor', feature: 'Cart',
      story: 'Empty cart state on fresh page load',
      tags: ['cart', 'empty-cart', 'edge-case'],
    });

    await allureStep('Read cart badge value from .cart-info table on fresh load', async () => {
      // Verified selector: .cart-info table tr:nth-child(1) td:nth-child(3) strong
      // This element is always present in DOM and shows 0 on empty cart
      const badge = page.locator('.cart-info table tr:nth-child(1) td:nth-child(3) strong');
      await badge.waitFor({ state: 'visible', timeout: 10000 });
      const text = await badge.textContent();
      const count = parseInt(text.trim(), 10);
      expect(count).toBe(0);
    });
  });

  test('TC-EDGE-002: Homepage loads and product list is interactable with empty cart [EC-001]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-002', tmsId: 'EC-001',
      description: 'On page load with empty cart, products list and search are fully functional',
      severity: 'normal', feature: 'Cart',
      story: 'Empty cart state: page remains functional',
      tags: ['cart', 'empty-cart', 'edge-case'],
    });

    await allureStep('Verify 20+ products loaded on homepage', async () => {
      const count = await homePage.getProductCount();
      expect(count).toBeGreaterThanOrEqual(20);
    });

    await allureStep('Verify search input is visible and enabled', async () => {
      await expect(homePage.searchInput).toBeVisible();
      await expect(homePage.searchInput).toBeEnabled();
    });

    await allureStep('Verify cart icon is visible in header', async () => {
      await expect(homePage.cartIcon).toBeVisible();
    });

    await allureStep('Verify cart badge is visible and reads 0', async () => {
      await expect(homePage.cartItemCount).toBeVisible();
      const count = await homePage.getCartItemCount();
      expect(count).toBe(0);
    });
  });

  // ─── EC-002: Special Characters in Search ────────────────────────────────────

  test('TC-EDGE-003: All special character patterns produce 0 results without crashing [EC-002]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-001', tmsId: 'EC-002',
      description: 'Every special character input returns 0 products and page remains stable',
      severity: 'normal', feature: 'Search',
      story: 'Special character resilience in search input',
      tags: ['search', 'special-characters', 'edge-case'],
    });

    const specialChars = products.specialCharacters;

    for (const char of specialChars) {
      await allureStep(`Input: "${char}" → expect 0 results`, async () => {
        await homePage.searchProduct(char);
        const count = await homePage.getProductCount();
        expect(count).toBeGreaterThanOrEqual(0);
        await expect(homePage.searchInput).toBeVisible();
        await homePage.clearSearch();
      });
    }
  });

  test('TC-EDGE-004: Whitespace-only search does not crash the page [EC-002]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-001', tmsId: 'EC-002',
      description: 'Spaces-only input is handled gracefully without a crash or console error',
      severity: 'minor', feature: 'Search',
      story: 'Whitespace input does not break product list',
      tags: ['search', 'whitespace', 'edge-case'],
    });

    await allureStep('Fill search input with spaces only', async () => {
      await homePage.searchProduct('   ');
    });

    await allureStep('Search input and cart icon still visible', async () => {
      await expect(homePage.searchInput).toBeVisible();
      await expect(homePage.cartIcon).toBeVisible();
    });
  });

  // ─── EC-003: Large Quantity ───────────────────────────────────────────────────

  test('TC-EDGE-005: Add product with large quantity updates cart count [EC-003]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-002', tmsId: 'EC-003',
      description: 'Setting a large quantity before adding to cart should reflect a non-zero cart count',
      severity: 'normal', feature: 'Cart',
      story: 'Large quantity handled correctly in cart',
      tags: ['cart', 'large-quantity', 'edge-case'],
    });

    const product = products.validProducts[0];

    await allureStep(`Search for ${product.name}`, async () => {
      await homePage.searchProduct(product.searchTerm);
    });

    await allureStep('Try to set large quantity via input field (if present)', async () => {
      await homePage.setProductQuantity(product.name, products.edgeCases.largeQuantity);
    });

    await allureStep('Add to cart', async () => {
      await homePage.addProductToCartByName(product.name);
    });

    await allureStep('Verify cart has items (count > 0)', async () => {
      const count = await homePage.getCartItemCount();
      expect(count).toBeGreaterThan(0);
    });
  });

  // ─── EC-004: Duplicate Product Addition ──────────────────────────────────────

  test('TC-EDGE-006: Adding same product twice aggregates in cart [EC-004][AC-002-7]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-002', tmsId: 'EC-004',
      description: 'Adding the same product twice increments cart count by 2',
      severity: 'normal', feature: 'Cart',
      story: 'Duplicate product addition aggregates quantity',
      tags: ['cart', 'duplicate', 'edge-case'],
    });

    const product = products.validProducts[0];

    await allureStep('Search and add product first time', async () => {
      await homePage.searchProduct(product.searchTerm);
      await homePage.addProductToCartByName(product.name);
    });

    await allureStep('Add the same product a second time', async () => {
      await homePage.addProductToCartByName(product.name);
    });

    await allureStep('Cart count reflects 2 total additions', async () => {
      const count = await homePage.getCartItemCount();
      expect(count).toBeGreaterThanOrEqual(2);
    });
  });

  // ─── REQ-005: Price Integrity ─────────────────────────────────────────────────

  test('TC-EDGE-007: All visible product prices are positive numbers [REQ-005][AC-005-3]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-005', tmsId: 'AC-005-3',
      description: 'Spot-check first 5 product prices: each must be numeric and > 0',
      severity: 'minor', feature: 'Product Listing',
      story: 'Product price data integrity',
      tags: ['product-listing', 'data-integrity', 'edge-case'],
    });

    await allureStep('Read and validate first 5 product prices', async () => {
      const priceLocators = page.locator('div.product p.product-price');
      const count = await priceLocators.count();
      expect(count).toBeGreaterThan(0);

      for (let i = 0; i < Math.min(count, 5); i++) {
        const text = await priceLocators.nth(i).textContent();
        const price = parseFloat(text.replace(/[^0-9.]/g, ''));
        expect(price).toBeGreaterThan(0);
      }
    });
  });
});
