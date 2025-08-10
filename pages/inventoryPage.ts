// pages/inventoryPage.ts
import { BasePage } from './basePage';
import { Page, Locator } from '@playwright/test';

export const PRODUCT_NAMES = {
    BACKPACK: 'sauce-labs-backpack',
    BIKE_LIGHT: 'sauce-labs-bike-light',
    BOLT_SHIRT: 'sauce-labs-bolt-t-shirt',
    FLEECE: 'sauce-labs-fleece-jacket',
    ONESIE: 'sauce-labs-onesie',
    TEST_SHIRT: 'test.allthethings()-t-shirt-(red)'
} as const;

export type ProductName = typeof PRODUCT_NAMES[keyof typeof PRODUCT_NAMES];

export type InventoryProduct = {
    name: string;
    price: number;
    index: number; // DOM index so tests can click by index
};

export type ProductElementData = {
    name: string;
    price: number;
    element: Locator;
};

export class InventoryPage extends BasePage {
    private readonly productSortContainer = '.product_sort_container';
    private readonly inventoryItemName = '.inventory_item_name';
    private readonly inventoryItemPrice = '.inventory_item_price';
    private readonly addToCartButton = (productName: string) => `[data-test="add-to-cart-${productName}"]`;
    private readonly addToCartDetailsButton = '[data-test="add-to-cart"]';
    private readonly removeButton = (productName: string) => `[data-test="remove-${productName}"]`;
    private readonly cartBadge = '.shopping_cart_badge';
    private readonly cartIcon = '.shopping_cart_link';
    private readonly inventoryItems = '.inventory_item';

    // Product details page locators
    private readonly productDetailsName = '[data-test="inventory-item-name"]';
    private readonly productDetailsPrice = '.inventory_details_price';

    private readonly burgerMenu = '#react-burger-menu-btn';
    private readonly logoutLink = '#logout_sidebar_link';

    // Track logged-in user
    private currentUsername: string = '';

    constructor(page: Page, username?: string) {
        super(page);
        if (username) {
            this.currentUsername = username;
        }
    }

    setUsername(username: string) {
        this.currentUsername = username;
    }

    async selectSortOption(option: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
        await this.page.selectOption(this.productSortContainer, option);
    }

    async getProductNames(): Promise<string[]> {
        return await this.page.$$eval(this.inventoryItemName,
            elements => elements.map(el => el.textContent || ''));
    }

    async getProductPrices(): Promise<number[]> {
        return await this.page.$$eval(this.inventoryItemPrice,
            elements => elements.map(el =>
                parseFloat(el.textContent?.replace('$', '') || '0')));
    }

    isSortedAscending(arr: number[] | string[]): boolean {
        return arr.every((val, idx, a) => !idx || a[idx - 1] <= val);
    }

    isSortedDescending(arr: number[] | string[]): boolean {
        return arr.every((val, idx, a) => !idx || a[idx - 1] >= val);
    }

    getRandomProduct(): ProductName {
        const products = Object.values(PRODUCT_NAMES);
        const randomIndex = Math.floor(Math.random() * products.length);
        return products[randomIndex];
    }

    async addProductToCart(productName?: ProductName): Promise<string> {
        const product = productName || this.getRandomProduct();
        await this.page.click(this.addToCartButton(product));
        return product;
    }

    async addProductFromDetails(): Promise<void> {
        await this.page.click(this.addToCartDetailsButton);
    }

    async removeProductFromCart(productName: string): Promise<void> {
        await this.page.click(this.removeButton(productName));
    }

    async getCartBadgeCount(): Promise<number> {
        const badge = await this.page.$(this.cartBadge);
        if (!badge) return 0;
        const text = await badge.textContent();
        return parseInt(text || '0');
    }

    async isCartBadgeVisible(): Promise<boolean> {
        return await this.page.isVisible(this.cartBadge);
    }

    async goToCart(): Promise<void> {
        await this.page.click(this.cartIcon);
    }

    async getTotalProducts(): Promise<number> {
        return await this.page.$$eval(this.inventoryItems, items => items.length);
    }

    /**
     * Normal click by product name (handles both normal and problem_user)
     */
    async clickProductByName(productName: string): Promise<void> {
        if (this.currentUsername === 'problem_user') {
            const productLinks = this.page.locator(this.inventoryItemName);
            const count = await productLinks.count();

            for (let i = 0; i < count; i++) {
                const text = (await productLinks.nth(i).textContent())?.trim();
                if (text === productName) {
                    await productLinks.nth(i).click();
                    return;
                }
            }
            throw new Error(`Product "${productName}" not found for problem_user`);
        }

        await this.page.locator(this.inventoryItemName).filter({ hasText: productName }).click();
    }

    /**
     * Click product by name for problem_user (manual list handling)
     */
    async clickProductByNameForProblemUser(productName: string): Promise<void> {
        const items = this.page.locator(this.inventoryItems);
        const count = await items.count();
        for (let i = 0; i < count; i++) {
            const name = (await items.nth(i).locator(this.inventoryItemName).innerText()).trim();
            if (name === productName) {
                await items.nth(i).locator(this.inventoryItemName).click();
                return;
            }
        }
        throw new Error(`Product "${productName}" not found for problem_user`);
    }

    // --- Product Details Methods ---
    async getProductDetailsName(): Promise<string | null> {
        return await this.page.textContent(this.productDetailsName);
    }

    async getProductDetailsPrice(): Promise<number> {
        const priceText = await this.page.locator(this.productDetailsPrice).innerText();
        return parseFloat(priceText.replace('$', ''));
    }
    // -------------------------------

    async logout(): Promise<void> {
        await this.page.click(this.burgerMenu);
        await this.page.click(this.logoutLink);
    }

    async attemptDirectAccess(): Promise<void> {
        await this.page.goto('/inventory.html');
    }

    async setFakeSession(): Promise<void> {
        await this.page.evaluate(() => {
            localStorage.setItem('session-username', 'standard_user');
        });
    }

    async waitForProductsReady(): Promise<void> {
        await this.page.waitForSelector('[data-test^="add-to-cart"]', { state: 'visible' });
    }

    async getProductsWithIndex(): Promise<InventoryProduct[]> {
        const items = this.page.locator(this.inventoryItems);
        const count = await items.count();
        const result: InventoryProduct[] = [];
        for (let i = 0; i < count; i++) {
            const item = items.nth(i);
            const name = (await item.locator(this.inventoryItemName).textContent())?.trim() ?? '';
            const priceText = (await item.locator(this.inventoryItemPrice).textContent())?.trim() ?? '';
            const price = parseFloat(priceText.replace('$', '')) || 0;
            result.push({ name, price, index: i });
        }
        return result;
    }

    /**
     * Reads all products with robust price parsing (supports $, ₹, commas)
     */
    private parsePrice(text: string): number {
        const cleaned = text.replace(/[^0-9.]/g, '');
        return parseFloat(cleaned) || 0;
    }

    /**
     * Gets all products from inventory page
     * @returns Array of InventoryProduct with name, price and index
     */
    async getAllProducts(): Promise<InventoryProduct[]> {
        const items = this.page.locator(this.inventoryItems);
        const count = await items.count();
        const products: InventoryProduct[] = [];
        for (let i = 0; i < count; i++) {
            const item = items.nth(i);
            const name = (await item.locator(this.inventoryItemName).innerText()).trim();
            const priceText = (await item.locator(this.inventoryItemPrice).innerText()).trim();
            const price = this.parsePrice(priceText);
            products.push({ name, price, index: i });
        }
        return products;
    }

    /**
     * Manual sort by price (desc), stable by original index
     */
    async sortProductsByPriceDescendingManual(): Promise<InventoryProduct[]> {
        const products = await this.getAllProducts();
        products.sort((a, b) => {
            if (b.price === a.price) return a.index - b.index;
            return b.price - a.price;
        });
        return products;
    }

    /**
     * Gets all products sorted by price descending
     * @returns Sorted array of InventoryProduct
     */
    async getAllProductsSortedByPriceDesc(): Promise<InventoryProduct[]> {
        const products = await this.getAllProducts();
        return [...products].sort((a, b) => b.price - a.price);
    }

    /**
     * Gets the third highest priced product from inventory
     * @returns InventoryProduct or null if less than 3 products exist
     */
    async getThirdHighestPricedProduct(): Promise<InventoryProduct | null> {
        const products = await this.getAllProducts();
        if (products.length < 3) return null;

        const sortedProducts = [...products].sort((a, b) => b.price - a.price);
        return sortedProducts[2];
    }

    /**
     * Tries to sort using dropdown, falls back to manual sorting if needed
     */
    async getProductsSortedByPriceDescWithFallback(option: 'az' | 'za' | 'lohi' | 'hilo' = 'hilo'):
        Promise<{ usedDropdown: boolean; products: InventoryProduct[] }> {
        try {
            await this.selectSortOption(option);
            await this.page.waitForTimeout(300);
        } catch (e) {
            // ignore — we'll fallback
        }

        const prices = await this.getProductPrices();
        const isDesc = this.isSortedDescending(prices);

        if (isDesc) {
            const products = await this.getProductsWithIndex();
            return { usedDropdown: true, products };
        } else {
            const products = await this.sortProductsByPriceDescendingManual();
            return { usedDropdown: false, products };
        }
    }

    /**
     * Clicks product by its DOM index
     */
    async clickProductByIndex(index: number): Promise<void> {
        await this.page.locator(this.inventoryItems).nth(index).locator(this.inventoryItemName).click();
    }

    /**
     * Gets all product elements from the page
     * @returns Array of Locators for each product item
     */
    async getProductElements(): Promise<Locator[]> {
        return this.page.locator('.inventory_item').all();
    }

    /**
     * Extracts product data from a single product element
     * @param element Locator for the product element
     * @returns Object with name, price and element reference
     */
    async extractProductData(element: Locator): Promise<ProductElementData> {
        return {
            name: await element.locator('.inventory_item_name').innerText(),
            price: parseFloat(
                (await element.locator('.inventory_item_price').innerText()).replace('$', '')
            ),
            element // reference to the actual element
        };
    }

    /**
     * Manually sorts products by price (descending)
     * @returns Sorted array of product data with element references
     */
    async manuallySortProductsByPriceDesc(): Promise<ProductElementData[]> {
        const products = await this.getProductElements();
        const productData = await Promise.all(
            products.map(p => this.extractProductData(p))
        );
        
        return productData.sort((a, b) => b.price - a.price);
    }

    /**
     * Gets the third highest priced product with element reference
     * @returns Product data with element reference
     * @throws Error if less than 3 products exist
     */
    async getThirdHighestPricedProductElement(): Promise<ProductElementData> {
        const sortedProducts = await this.manuallySortProductsByPriceDesc();
        if (sortedProducts.length < 3) {
            throw new Error('Not enough products to get third highest');
        }
        return sortedProducts[2];
    }
}