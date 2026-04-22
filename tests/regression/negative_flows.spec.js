/**
 * Negative Flows – Regression Suite
 * Maps to: REQ-001, REQ-003, REQ-004
 * Covers: Validation messages and invalid input handling
 */

const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../pages/HomePage');
const { CheckoutPage } = require('../../pages/CheckoutPage');
const { ConfirmationPage } = require('../../pages/ConfirmationPage');
const { applyAllureLabels, allureStep } = require('../../utils/allureHelper');
const products = require('../../testdata/products.json');

test.describe('Negative Flows – Regression', () => {
  let homePage, checkoutPage, confirmationPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    checkoutPage = new CheckoutPage(page);
    confirmationPage = new ConfirmationPage(page);
    await homePage.navigate();
  });

  // ─── REQ-001: Search Negative ────────────────────────────────────────────────

  test('TC-NEG-001: Non-matching search shows no products [REQ-001][AC-001-4]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-001', tmsId: 'AC-001-4',
      description: 'Search term with zero matches returns 0 products and shows no-results state',
      severity: 'normal', feature: 'Search',
      story: 'No-match search shows empty results state',
      tags: ['search', 'no-results', 'negative'],
    });

    const term = products.partialSearchTerms.no_match; // 'zzznotaproduct'

    await allureStep('Enter a non-matching search term', async () => {
      await homePage.searchProduct(term);
    });

    await allureStep('Verify no product cards are displayed', async () => {
      const count = await homePage.getProductCount();
      expect(count).toBe(0);
    });
  });

  test('TC-NEG-002: Special characters in search produce no results [REQ-001][AC-001-5]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-001', tmsId: 'AC-001-5',
      description: 'Special characters in search input should not crash page and return 0 products',
      severity: 'normal', feature: 'Search',
      story: 'Special character input handled gracefully',
      tags: ['search', 'special-characters', 'negative'],
    });

    const specialChar = products.specialCharacters[0]; // '@#$%'

    await allureStep(`Type special characters: "${specialChar}"`, async () => {
      await homePage.searchProduct(specialChar);
    });

    await allureStep('Page is functional and shows 0 products', async () => {
      const count = await homePage.getProductCount();
      expect(count).toBe(0);
      await expect(homePage.searchInput).toBeVisible();
    });
  });

  // ─── REQ-003: Promo Code Negative ────────────────────────────────────────────

  test('TC-NEG-003: Invalid promo code shows error message [REQ-003][AC-003-4]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-003', tmsId: 'AC-003-4',
      description: 'Invalid promo code shows error message containing "Invalid"',
      severity: 'normal', feature: 'Checkout',
      story: 'Invalid promo code rejected with visible error',
      tags: ['checkout', 'promo-code', 'negative', 'validation'],
    });

    const product = products.validProducts[0];

    await allureStep('Add product and navigate to order summary', async () => {
      await homePage.searchProduct(product.searchTerm);
      await homePage.addProductToCartByName(product.name);
      await homePage.openCart();
      await homePage.proceedToCheckout();
      await checkoutPage.waitForLoad();
    });

    await allureStep('Apply invalid promo code', async () => {
      await checkoutPage.applyPromoCode(products.promoCode.invalid);
    });

    await allureStep('Verify error message for invalid promo code', async () => {
      const msg = await checkoutPage.getPromoMessage();
      expect(msg.toLowerCase()).toMatch(/invalid/i);
    });
  });

  // ─── REQ-004: Terms & Conditions Negative ────────────────────────────────────

  test('TC-NEG-004: Checkout without accepting Terms does not complete order [REQ-004][AC-004-3]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-004', tmsId: 'AC-004-3',
      description: 'Clicking Proceed without checking Terms & Conditions must not show success message',
      severity: 'critical', feature: 'Checkout',
      story: 'Terms & Conditions required for order placement',
      tags: ['checkout', 'terms', 'validation', 'negative'],
    });

    const product = products.validProducts[0];

    await allureStep('Add product and navigate to checkout', async () => {
      await homePage.searchProduct(product.searchTerm);
      await homePage.addProductToCartByName(product.name);
      await homePage.openCart();
      await homePage.proceedToCheckout();
      await checkoutPage.waitForLoad();
    });

    await allureStep('Click Place Order', async () => {
      await checkoutPage.placeOrder();
      await confirmationPage.waitForLoad();
    });

    await allureStep('Select country but skip Terms & Conditions', async () => {
      await confirmationPage.selectCountry(products.checkout.country);
      // Intentionally do NOT call acceptTerms()
    });

    await allureStep('Click Proceed without accepting Terms', async () => {
      await confirmationPage.clickProceed();
    });

    await allureStep('Verify success message is NOT shown (order blocked)', async () => {
      const isSuccess = await confirmationPage.isSuccessVisible();
      expect(isSuccess).toBe(false);
    });
  });

  test('TC-NEG-005: Numeric-only search returns no products [REQ-001][AC-001-5]', async ({ page }) => {
    await applyAllureLabels({
      reqId: 'REQ-001', tmsId: 'AC-001-5',
      description: 'Entering numbers only in search returns 0 matching products',
      severity: 'minor', feature: 'Search',
      story: 'Numeric search gracefully returns no results',
      tags: ['search', 'numeric', 'negative'],
    });

    const numericTerm = products.specialCharacters[4]; // '123456'

    await allureStep('Enter numeric-only search term', async () => {
      await homePage.searchProduct(numericTerm);
    });

    await allureStep('Verify 0 products match numeric input', async () => {
      const count = await homePage.getProductCount();
      expect(count).toBe(0);
    });
  });
});
