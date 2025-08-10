// tests/tc_002_product_price_consistency.spec.ts
import { test, expect } from '@playwright/test';
import { PageManager } from '../utils/page-manager';

test.describe('TC-002 - Third Highest Priced Product Name & Price Consistency', () => {
  let pageManager: PageManager;
 

    test.beforeEach(async ({ page }) => {
        pageManager = new PageManager(page);
        await pageManager.init();
        await pageManager.loginAsUser('STANDARD');
        await expect(page).toHaveURL(/.*inventory.html/);
    });

  test('Verify third highest priced product details match list view', async ({ page }) => {
    // Step 1: Sort products by price (High -> Low)
    await pageManager.inventoryPage.selectSortOption('hilo');

    // Step 2: Wait / retry until we observe descending order (handles slow sorting)
    const maxRetries = 6;
    let prices = [] as number[];
    for (let i = 0; i < maxRetries; i++) {
      // small pause to let UI update
      await page.waitForTimeout(300);
      prices = await pageManager.inventoryPage.getProductPrices();
      if (pageManager.inventoryPage.isSortedDescending(prices)) break;
    }

    // Step 3: Read names & prices
    const names = await pageManager.inventoryPage.getProductNames();

    // Defensive checks
    expect(names.length, 'need at least 3 products').toBeGreaterThanOrEqual(3);
    expect(prices.length, 'need at least 3 prices').toBeGreaterThanOrEqual(3);

    // Step 4: Pick 3rd highest (index 2)
    const thirdIndex = 2;
    const expectedName = names[thirdIndex].trim();
    const expectedPrice = prices[thirdIndex];

    // Step 5: Click product name to open details
    await pageManager.inventoryPage.clickProductByName(expectedName);

    // Wait for details page URL (common pattern)
    await expect(page).toHaveURL(/.*inventory-item.html/);

    // Step 6: Verify name on details page matches inventory list
    const actualName = (await pageManager.inventoryPage.getProductDetailsName())?.trim() || '';
    expect(actualName).toBe(expectedName);

    // Step 7: Verify price on details page matches inventory list price
    const actualPrice = await pageManager.inventoryPage.getProductDetailsPrice();
    expect(actualPrice).toBe(expectedPrice);
  });
    test.afterEach(async ({ page }, testInfo) => {
          if (testInfo.status !== testInfo.expectedStatus) {
              const screenshot = await page.screenshot();
              await testInfo.attach('screenshot-on-failure', {
                  body: screenshot,
                  contentType: 'image/png'
              });
          }
      });
});
