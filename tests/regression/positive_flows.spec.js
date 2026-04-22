/**
 * Positive Flows – Regression Suite
 * Maps to: REQ-001, REQ-002, REQ-003, REQ-004, REQ-005
 * Covers: Successful E2E journeys for Search → Cart → Checkout
 */

const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../pages/HomePage');
const { CheckoutPage } = require('../../pages/CheckoutPage');
const { ConfirmationPage } = require('../../pages/ConfirmationPage');
const { ApiValidator } = require('../../utils/apiValidator');
const { applyAllureLabels, allureStep } = require('../../utils/allureHelper');
const products = require('../../testdata/products.json');

test.describe('Positive Flows – Regression', () => {
  let homePage, checkoutPage, confirmationPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    checkoutPage = new CheckoutPage(page);
    confirmationPage = new ConfirmationPage(page);
    await homePage.navigate();
  });

  // ─── REQ-001: Search ─────────────────────────────────────────────────────────

  test('TC-POS-001: Search returns multiple results for partial keyword [REQ-001][AC-001-3]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-001', tmsId: 'AC-001-3',
      description: 'Partial search "ber" returns Strawberry and Blueberry',
      severity: 'normal', feature: 'Search',
      story: 'Partial keyword search matches multiple products',
      tags: ['search', 'partial-match'],
    });

    const term = products.partialSearchTerms.multi_match; // 'ber'

    await allureStep('Enter partial search term "ber"', async () => {
      await homePage.searchProduct(term);
    });

    await allureStep('Verify multiple products are returned', async () => {
      const count = await homePage.getProductCount();
      expect(count).toBeGreaterThan(1);
    });

    await allureStep('Verify returned names contain the search term', async () => {
      const names = await homePage.getVisibleProductNames();
      const matches = names.filter(n => n.toLowerCase().includes(term.toLowerCase()));
      expect(matches.length).toBeGreaterThan(1);
    });
  });

  test('TC-POS-002: Search with a unique term returns one product [REQ-001][AC-001-2]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-001', tmsId: 'AC-001-2',
      description: 'Search term "Bro" uniquely matches Brocolli → exactly 1 result',
      severity: 'normal', feature: 'Search',
      story: 'Single product returned for specific search term',
      tags: ['search', 'single-match'],
    });

    await allureStep('Search for "Bro"', async () => {
      await homePage.searchProduct(products.partialSearchTerms.single_match);
    });

    await allureStep('Exactly one product is displayed', async () => {
      const count = await homePage.getProductCount();
      expect(count).toBe(1);
    });
  });

  test('TC-POS-003: Clearing search restores all products [REQ-001][AC-001-6]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-001', tmsId: 'AC-001-6',
      description: 'After clearing search field, all products appear again',
      severity: 'normal', feature: 'Search',
      story: 'Search clear restores full product list',
      tags: ['search', 'clear'],
    });

    await allureStep('Filter products by searching "Bro"', async () => {
      await homePage.searchProduct('Bro');
      const filtered = await homePage.getProductCount();
      expect(filtered).toBe(1);
    });

    await allureStep('Clear search and verify all products return', async () => {
      await homePage.clearSearch();
      const allCount = await homePage.getProductCount();
      expect(allCount).toBeGreaterThanOrEqual(20);
    });
  });

  // ─── REQ-002: Cart ────────────────────────────────────────────────────────────

  test('TC-POS-004: Add single product to cart and verify cart count [REQ-002][AC-002-2]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-002', tmsId: 'AC-002-2',
      description: 'Cart badge count increments to 1 after adding a product',
      severity: 'normal', feature: 'Cart',
      story: 'Add product and verify cart badge updates',
      tags: ['cart', 'add-product'],
    });

    const product = products.validProducts[0]; // Brocolli

    await allureStep(`Search for ${product.name}`, async () => {
      await homePage.searchProduct(product.searchTerm);
    });

    await allureStep('Add product to cart', async () => {
      await homePage.addProductToCartByName(product.name);
    });

    await allureStep('Verify cart count is 1', async () => {
      const count = await homePage.getCartItemCount();
      expect(count).toBe(1);
    });
  });

  test('TC-POS-005: Add two different products and verify cart count [REQ-002][AC-002-4]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-002', tmsId: 'AC-002-4',
      description: 'Adding 2 different products sets cart count to 2',
      severity: 'normal', feature: 'Cart',
      story: 'Multiple products reflected accurately in cart',
      tags: ['cart', 'multiple-products'],
    });

    const productsToAdd = [products.validProducts[0], products.validProducts[2]];

    for (const product of productsToAdd) {
      await allureStep(`Add ${product.name} to cart`, async () => {
        await homePage.searchProduct(product.searchTerm);
        await homePage.addProductToCartByName(product.name);
        await homePage.clearSearch();
      });
    }

    await allureStep('Cart count equals number of products added', async () => {
      const count = await homePage.getCartItemCount();
      expect(count).toBe(productsToAdd.length);
    });
  });

  // ─── REQ-003: Promo Code ─────────────────────────────────────────────────────

  test('TC-POS-006: Apply valid promo code gets discount [REQ-003][AC-003-3]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-003', tmsId: 'AC-003-3',
      description: 'Valid promo "rahulshettyacademy" applies a discount',
      severity: 'normal', feature: 'Checkout',
      story: 'Valid promo code reduces order amount',
      tags: ['checkout', 'promo-code', 'discount'],
    });

    const product = products.validProducts[0];

    await allureStep('Add product and go to cart', async () => {
      await homePage.searchProduct(product.searchTerm);
      await homePage.addProductToCartByName(product.name);
      await homePage.openCart();
      await homePage.proceedToCheckout();
      await checkoutPage.waitForLoad();
    });

    await allureStep('Apply valid promo code', async () => {
      await checkoutPage.applyPromoCode(products.promoCode.valid);
    });

    await allureStep('Verify discount confirmation message', async () => {
      const msg = await checkoutPage.getPromoMessage();
      expect(msg.toLowerCase()).toMatch(/applied|discount|code/i);
    });
  });

  // ─── REQ-004 [CRITICAL – API Validated] ──────────────────────────────────────

  test('TC-POS-007 [CRITICAL]: Complete E2E checkout with confirmation [REQ-004][AC-004-4]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-004', tmsId: 'AC-004-4',
      description: 'Critical: Add product → open cart → checkout → select country → accept terms → place order → success',
      severity: 'critical', feature: 'Checkout',
      story: 'Full E2E order placement with success confirmation',
      tags: ['e2e', 'critical', 'checkout', 'api-validation'],
    });

    const apiValidator = new ApiValidator(page);
    const product = products.criticalProduct;

    await allureStep('Add product to cart', async () => {
      await homePage.searchProduct(product.searchTerm);
      await homePage.addProductToCartByName(product.name);
    });

    await allureStep('Navigate to checkout summary', async () => {
      await homePage.openCart();
      await homePage.proceedToCheckout();
      await checkoutPage.waitForLoad();
    });

    await allureStep('Place order from summary page', async () => {
      await checkoutPage.placeOrder();
      await confirmationPage.waitForLoad();
    });

    await allureStep('Select country from typeahead', async () => {
      await confirmationPage.selectCountry(products.checkout.country);
    });

    await allureStep('Accept Terms & Conditions', async () => {
      await confirmationPage.acceptTerms();
    });

    await allureStep('Submit order (with API monitoring)', async () => {
      apiValidator.startCapturing('rahulshettyacademy.com');
      await confirmationPage.clickProceed();
    });

    await allureStep('Validate API response (Critical check)', async () => {
      await page.waitForTimeout(2000);
      await apiValidator.validateResponseStatus('rahulshettyacademy.com', 200);
    });

    await allureStep('Verify success/thank-you message is displayed', async () => {
      const isSuccess = await confirmationPage.isSuccessVisible();
      expect(isSuccess).toBe(true);
      const successText = await confirmationPage.getSuccessMessageText();
      expect(successText).toBeTruthy();
    });
  });

  // ─── REQ-005: Product Listing ─────────────────────────────────────────────────

  test('TC-POS-008: All products are listed on homepage [REQ-005][AC-005-1]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-005', tmsId: 'AC-005-1',
      description: 'Homepage displays 20+ products without any search filter',
      severity: 'minor', feature: 'Product Listing',
      story: 'All products visible on homepage',
      tags: ['product-listing', 'ui-validation'],
    });

    await allureStep('Count all products on homepage', async () => {
      const count = await homePage.getProductCount();
      expect(count).toBeGreaterThanOrEqual(20);
    });
  });
});
