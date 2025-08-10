# 🧪 PLAYWRIGHT TEST SUITE: SAUCE DEMO WEBSITE

<!-- This is like having a robot shopper that tests the website for you -->
This repository contains **automated tests** for [Sauce Demo](https://www.saucedemo.com/) - a practice shopping website. We use Playwright (a testing tool) to automatically:
- Log in to the website
- Browse products
- Add items to cart
- Check prices
- Complete checkouts

## 🔍 Features

- **TypeScript Implementation**: Strong typing and better maintainability
- **Page Object Model**: Modular and reusable page components
- **Parallel Execution**: Optimized test execution with worker threads
- **Comprehensive Reporting**: Detailed Allure reports with screenshots and videos
- **Cross-browser Testing**: Support for Chromium, Firefox, and WebKit
- **CI/CD Ready**: Configured for continuous integration

## 🏗️ Project Structure

```
project/
├── tests/            # Test suites
├── pages/            # Page Object Models
├── utils/            # Helper functions
├── data/             # Test data
├── allure-report/    # Test reports
└── config files      # TypeScript and Playwright configs

---
## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- npm (Node Package Manager)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Suryaaa007/saucedemo-playwright-e2e.git
cd saucedemo-pw-ts-automation
```

2. Install dependencies:
```bash
npm install
```

3. Install Playwright browsers:
```bash
npx playwright install
```
## 🎯 Running Tests

### Test Execution Commands

```bash
# Run all tests
npm run test

# Run with UI mode
npm run test:headed

# Run with Allure reporting
npm run test:allure       # Run tests with Allure reporter
npm run allure:report     # Generate and open Allure report
```

## 🔍 WHAT WE'RE TESTING (Test Cases)

### 🛒 TEST #1: "Buying the Cheapest Stuff"
**Scenario:** Add the 3 cheapest items to cart, then remove one before buying

✅ **What we verify:**
- Prices sort correctly (cheapest first)
- Cart shows right items
- Math calculations are correct
- Order completes successfully

### 💰 TEST #2: "Price Matching Check"
**Scenario:** Check if the 3rd most expensive product shows the same price everywhere

✅ **What we verify:**
- Prices sort correctly (expensive first)
- Product page matches list price
- No price display bugs

### 🐛 TEST #3: "Problem User Test"
**Scenario:** Test special account with known website issues

✅ **What we verify:**
- Sorting still works
- Prices display correctly
- Website handles problem cases

---

## 🛠️ Framework Components

### Page Objects
- `LoginPage`: Authentication flows
- `InventoryPage`: Product listing and management
- `CheckoutPage`: Purchase process
- `BasePage`: Common functionality
- `ProductDetailspage`: sorting of products 

### Utilities
- `PageManager`: Page object initialization and management
- `TestHelper`: Common test utilities
- `ReportHelper`: Reporting utilities




🆘 HELP FOR BEGINNERS
🔑 Key Terms Explained:



Page Manager = Like a TV remote - switches between different website pages

Test Data = All usernames/passwords in one place for easy updates

Problem User = A special test account that helps find website bugs

Sorting Checks = Makes sure "Sort by Price" actually works correctly

💡 Pro Tip:
You don't need to understand code to run these tests! Just use the commands above.

📸 WHEN TESTS FAIL
The system automatically:

Takes screenshots of problems

Records what went wrong

Saves all steps leading to the failure

You can also manually add screenshots:

typescript
testInfo.attach('screenshot', { 
  body: screenshot, 
  contentType: 'image/png' 
});

