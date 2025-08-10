# 🧪 PLAYWRIGHT TEST SUITE: SAUCE DEMO WEBSITE

<!-- This is like having a robot shopper that tests the website for you -->
This repository contains **automated tests** for [Sauce Demo](https://www.saucedemo.com/) - a practice shopping website. We use Playwright (a testing tool) to automatically:
- Log in to the website
- Browse products
- Add items to cart
- Check prices
- Complete checkouts

🔍 **In Plain English:**  
We've created "robot scripts" that:
1. Pretend to be a human user shopping on the website
2. Check if everything works correctly
3. Run these checks 100x faster than a real person
4. Never get tired or need coffee breaks!

---

## 🗂️ WHERE EVERYTHING LIVES (Project Structure)
sauce-demo-tests/
├── tests/ # All test scripts
│ ├── tc_001... # Test 1: Buying cheapest items
│ ├── tc_002... # Test 2: Checking prices
│ └── tc_003... # Test 3: Special user tests
│
├── utils/ # Helper tools
│ └── page-manager.ts # "Remote control" for pages
│
├── pages/ # Page blueprints
│ ├── inventoryPage.ts # Product list page
│ ├── checkoutPage.ts # Checkout process
│ └── productDetailsPage.ts # Item details
│
├── data/ # All test data
│ └── test-data.ts # Usernames, passwords, etc.
│
└── playwright.config.ts # Test settings

text

---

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

## 🛠️ GETTING STARTED

### 1. INSTALL EVERYTHING (One Time Setup)
```bash
# Download all required tools
npm install

# Install browsers for testing
npx playwright install
2. RUNNING TESTS
Run all tests:

bash
npx playwright test
Run specific test:

bash
npx playwright test tests/tc_001_checkout_least_expensive.spec.ts
See tests running (like a real user):

bash
npx playwright test --headed
3. VIEW RESULTS
See pretty test reports:

bash
npx playwright show-report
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

