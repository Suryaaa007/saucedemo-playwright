import { test, expect } from '@playwright/test';
import { PageManager } from '../utils/page-manager';

import { PRODUCT_NAMES, ProductName } from '@pages/inventoryPage';

// Mapping function for display names to enum values
function getProductEnumByDisplayName(displayName: string): ProductName | undefined {
    const map: Record<string, ProductName> = {
        'Sauce Labs Backpack': PRODUCT_NAMES.BACKPACK,
        'Sauce Labs Bike Light': PRODUCT_NAMES.BIKE_LIGHT,
        'Sauce Labs Bolt T-Shirt': PRODUCT_NAMES.BOLT_SHIRT,
        'Sauce Labs Fleece Jacket': PRODUCT_NAMES.FLEECE,
        'Sauce Labs Onesie': PRODUCT_NAMES.ONESIE,
        'Test.allTheThings() T-Shirt (Red)': PRODUCT_NAMES.TEST_SHIRT,
    };
    return map[displayName];
}

test.describe('tc_001checkout-least-expensive', () => {
    let pageManager: PageManager;

    test.beforeEach(async ({ page }) => {
        pageManager = new PageManager(page);
        await pageManager.init();
        await pageManager.loginAsUser('STANDARD');
        await expect(page).toHaveURL(/.*inventory.html/);
    });

    test('TC-001 - Add three least expensive products, remove second-least, checkout and verify pricing & order confirmation', async ({ page }) => {
        // 1. Sort by price ascending
        await pageManager.inventoryPage.selectSortOption('lohi');
        await pageManager.inventoryPage.waitForProductsReady();

        // 2. Get all product names and prices
        const names = await pageManager.inventoryPage.getProductNames();
        const prices = await pageManager.inventoryPage.getProductPrices();

        // 3. Get the 3 least expensive
        const products = names.map((name, i) => ({ name, price: prices[i] }))
                              .sort((a, b) => a.price - b.price);
        const [A, B, C] = products.slice(0, 3);

        // 4. Add each to cart by name (using enum mapping)
        for (const prod of [A, B, C]) {
            const productEnum = getProductEnumByDisplayName(prod.name);
            if (productEnum) {
                await pageManager.inventoryPage.addProductToCart(productEnum);
            } else {
                throw new Error(`Unknown product display name: ${prod.name}`);
            }
        }
        await expect(page.locator('.shopping_cart_badge')).toHaveText('3');

        // 5. Go to cart, verify all 3
        await pageManager.inventoryPage.goToCart();
        let cartItems = await pageManager.checkoutPage.getCartItems();
        expect(cartItems.map(i => i.name)).toEqual([A.name, B.name, C.name]);

        // 6. Remove the second-least (B)
        const productEnumB = getProductEnumByDisplayName(B.name);
        if (!productEnumB) throw new Error(`Unknown product display name: ${B.name}`);
        await pageManager.inventoryPage.removeProductFromCart(productEnumB);
        await expect(page.locator('.shopping_cart_badge')).toHaveText('2');

        // 7. Verify only A and C remain
        cartItems = await pageManager.checkoutPage.getCartItems();
        expect(cartItems.map(i => i.name).sort()).toEqual([A.name, C.name].sort());

        // 8. Checkout
        await pageManager.checkoutPage.proceedToCheckout();
        await pageManager.checkoutPage.waitForCheckoutForm();
        await pageManager.checkoutPage.fillCheckoutInfo('First', 'Last', '12345');
        // Use direct selector for continue button
        await page.click('[data-test="continue"]');

        // 9. On overview, verify names, prices, subtotal, tax, total
        const overviewItems = await pageManager.checkoutPage.getCartItems();
        expect(overviewItems.map(i => i.name).sort()).toEqual([A.name, C.name].sort());
        expect(overviewItems.map(i => i.price).sort()).toEqual([A.price, C.price].sort());
        const subtotal = await pageManager.checkoutPage.getTotalPrice();
        expect(subtotal).toBeCloseTo(A.price + C.price, 2);

        // Tax and total
        const taxText = await page.textContent('.summary_tax_label');
        const tax = parseFloat(taxText?.replace(/[^\d.]/g, '') || '0');
        const totalText = await page.textContent('.summary_total_label');
        const total = parseFloat(totalText?.replace(/[^\d.]/g, '') || '0');
        expect(total).toBeCloseTo(subtotal + tax, 2);

        // 10. Finish and check confirmation
        await pageManager.checkoutPage.finishCheckout();
        const confirmation = await page.textContent('.complete-header');
        expect(confirmation?.toUpperCase()).toContain('THANK YOU FOR YOUR ORDER');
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
