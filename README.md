# GreenKart – Playwright JS Automation Framework

> **AUT**: https://rahulshettyacademy.com/seleniumPractise/  
> **Framework**: Playwright + Allure Reporting + Page Object Model

---

## 📁 Project Structure

```
├── pages/
│   ├── HomePage.js          # Search, Cart, Product Listing (REQ-001, REQ-002, REQ-005)
│   ├── CheckoutPage.js      # Order Summary, Promo Code (REQ-003)
│   └── ConfirmationPage.js  # Country, Terms, Order Success (REQ-004)
├── tests/
│   └── regression/
│       ├── positive_flows.spec.js   # Successful E2E journeys
│       ├── negative_flows.spec.js   # Validation messages, invalid inputs
│       └── edge_cases.spec.js       # Empty cart, special chars, large qty
├── testdata/
│   └── products.json        # Centralized test data (products, promos, edge data)
├── utils/
│   ├── allureHelper.js      # Allure label annotations mapped to REQUIREMENTS.md
│   └── apiValidator.js      # Network/API response validator (Critical tests only)
├── REQUIREMENTS.md          # Functional specification source of truth
├── playwright.config.js     # Playwright configuration
└── package.json             # NPM scripts
```

---

## 🚀 Quick Start

### Install dependencies
```bash
npm install
npx playwright install chromium
```

---

## 🧪 Running Tests

| Command | Description |
|---|---|
| `npm run test:regression` | Run **entire** regression suite |
| `npm run test:positive` | Run positive/E2E flows only |
| `npm run test:negative` | Run negative/validation flows only |
| `npm run test:edge` | Run edge case scenarios only |
| `npm run test:regression:ci` | CI mode (headless, retries enabled) |

---

## 📊 Allure Reports

```bash
# After running tests:
npm run allure:serve       # Live serve from allure-results (recommended)

# Or generate & open:
npm run allure:generate
npm run allure:open
```
