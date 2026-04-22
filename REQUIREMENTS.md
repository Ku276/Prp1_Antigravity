# GreenKart – Functional Requirements

## Project: Selenium Practice Site
**URL**: https://rahulshettyacademy.com/seleniumPractise/

---

## REQ-001: Search Functionality
**Priority**: High | **Category**: Core Feature

### Acceptance Criteria
- AC-001-1: User can search products by name using the search input field.
- AC-001-2: Search results update dynamically as the user types.
- AC-001-3: Partial matches (e.g., "ber" returns "Strawberry", "Blueberry") must work.
- AC-001-4: If no product matches the search query, the message "Sorry, no products matched your search!" must be displayed.
- AC-001-5: Special characters or numbers in the search field should return no results gracefully.
- AC-001-6: Clearing the search field must restore all products.

---

## REQ-002: Cart Management
**Priority**: High | **Category**: Core Feature

### Acceptance Criteria
- AC-002-1: User can click "ADD TO CART" button on any product to add it.
- AC-002-2: Cart icon displays the total item count after adding products.
- AC-002-3: User can open the cart preview by clicking the cart icon.
- AC-002-4: Cart preview shows product name, unit price, quantity, and total amount.
- AC-002-5: User can increment/decrement item quantity using "+" and "-" buttons inside the cart.
- AC-002-6: User can proceed to checkout from the cart preview via "PROCEED TO CHECKOUT".
- AC-002-7: Cart must reflect correct total when multiple items of the same product are added.
- AC-002-8: If cart is empty, the checkout flow must not proceed (edge case).

---

## REQ-003: Checkout – Order Summary
**Priority**: High | **Category**: Core Feature

### Acceptance Criteria
- AC-003-1: Order summary page must display all items added to the cart with correct totals.
- AC-003-2: User can apply a promo code using the promo code input and "Apply" button.
- AC-003-3: A valid promo code (e.g., "rahulshettyacademy") must apply a discount.
- AC-003-4: An invalid promo code must display the error message "Invalid code ..!".
- AC-003-5: User can click "Place Order" to navigate to the final confirmation step.

---

## REQ-004: Checkout – Final Confirmation
**Priority**: Critical | **Category**: Core Feature

### Acceptance Criteria
- AC-004-1: User must select a country from the dropdown on the final confirmation page.
- AC-004-2: User must check the "Terms & Conditions" checkbox before proceeding.
- AC-004-3: Clicking "Proceed" without accepting Terms & Conditions must display the error: "Please accept Terms & Conditions - Required".
- AC-004-4: After selecting country and agreeing to Terms, clicking "Proceed" must complete the order successfully.
- AC-004-5: Order confirmation/success message must be visible after completing the checkout.

---

## REQ-005: Product Listing
**Priority**: Medium | **Category**: UI Validation

### Acceptance Criteria
- AC-005-1: All 30 products must be listed on the homepage.
- AC-005-2: Each product card must display a name, price, quantity input, and "ADD TO CART" button.
- AC-005-3: Product prices must be numeric and positive.

---

## Edge Cases

### EC-001: Empty Cart Checkout
- Attempting to access the checkout page with an empty cart should not throw unhandled errors.

### EC-002: Special Characters Search
- Entering special characters (e.g., "@#$%") in the search field must not crash the page and should show no results message.

### EC-003: Large Quantity
- Entering a large quantity (e.g., 999) for a product and adding to cart should reflect correct totals.

### EC-004: Duplicate Product Addition
- Adding the same product multiple times should aggregate quantity in the cart, not create duplicate entries.
