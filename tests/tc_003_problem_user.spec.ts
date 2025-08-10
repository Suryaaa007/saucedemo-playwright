import { test, expect } from '@playwright/test';
import { PageManager } from '../utils/page-manager';
import { UserType } from '../data/test-data';

test.describe('Product verification tests', () => {
  let pageManager: PageManager;

  test.beforeEach(async ({ page }) => {
    pageManager = new PageManager(page);
    await pageManager.init('PROBLEM'); // Initialize with problem user by default
  });

  test('TC-003: Verify 3rd highest-priced product name and price for problem_user', async ({ page }) => {
    // Step 1: Verify login and inventory page
    await pageManager.inventoryPage.waitForProductsReady();
    expect(pageManager.getCurrentUser()).toBe('PROBLEM');
    await expect(page).toHaveURL(/inventory.html/);

    // Step 2: Get and navigate to 3rd highest priced product
    const inventoryProduct = await pageManager.inventoryPage.getThirdHighestPricedProductElement();
    console.log(`Expected Product: ${inventoryProduct.name} | Price: ${inventoryProduct.price}`);
    
    await inventoryProduct.element.locator('.inventory_item_name').click();
    await expect(page).toHaveURL(/.*inventory-item.html/);

    // Steps 3 & 4: Verify product details
    const detailsName = await pageManager.productDetailsPage.getProductName();
    const detailsPrice = await pageManager.productDetailsPage.getProductPrice();
    
    // Verification with error handling
    try {
      expect(detailsName).toBe(inventoryProduct.name);
      expect(detailsPrice).toBe(inventoryProduct.price);
      console.log(`Verified product: ${detailsName} | Price: ${detailsPrice}`);
    } catch (error) {
      console.error(`Verification failed: ${error}`);
      throw error;
    }

    // Alternative verification using PageManager's method
    await pageManager.verifyProductDetails(inventoryProduct.name, inventoryProduct.price);
  });

  // Additional test case for standard user behavior
  test('Standard user can sort using dropdown', async ({ page }) => {
    await pageManager.reset();
    await pageManager.init('STANDARD');
    
    await pageManager.inventoryPage.selectSortOption('hilo');
    const prices = await pageManager.inventoryPage.getProductPrices();
    const isDesc = pageManager.inventoryPage.isSortedDescending(prices);
    
    expect(isDesc).toBeTruthy();
    console.log('Standard user dropdown sorting verified');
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