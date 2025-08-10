import {  expect } from '@playwright/test'; // Add expect to imports
import { Page } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { InventoryPage, InventoryProduct } from '../pages/inventoryPage';
import { CheckoutPage } from '../pages/checkoutPage';
import { ProductDetailsPage } from '../pages/productDetailsPage';
import { TEST_USERS, UserType } from '../data/test-data';

export class PageManager {
    private readonly page: Page;
    private _loginPage?: LoginPage;
    private _inventoryPage?: InventoryPage;
    private _checkoutPage?: CheckoutPage;
    private _productDetailsPage?: ProductDetailsPage;
    private _currentUser?: UserType;

    constructor(page: Page) {
        this.page = page;
    }

    // Lazy initialization of page objects with username support
    get loginPage(): LoginPage {
        if (!this._loginPage) {
            this._loginPage = new LoginPage(this.page);
        }
        return this._loginPage;
    }

    get inventoryPage(): InventoryPage {
        if (!this._inventoryPage) {
            const username = this._currentUser ? TEST_USERS[this._currentUser].username : '';
            this._inventoryPage = new InventoryPage(this.page, username);
        }
        return this._inventoryPage;
    }

    get checkoutPage(): CheckoutPage {
        if (!this._checkoutPage) {
            this._checkoutPage = new CheckoutPage(this.page);
        }
        return this._checkoutPage;
    }

    get productDetailsPage(): ProductDetailsPage {
        if (!this._productDetailsPage) {
            this._productDetailsPage = new ProductDetailsPage(this.page);
        }
        return this._productDetailsPage;
    }

    /**
     * Initialize with optional user type
     */
    async init(userType?: UserType) {
        await this.page.goto('/', { waitUntil: 'networkidle' });
        await this.page.waitForSelector('#login-button', { state: 'visible' });
        if (userType) {
            await this.loginAsUser(userType);
        }
    }

    /**
     * Login as a specific user type
     */
    async loginAsUser(userType: UserType) {
        const user = TEST_USERS[userType];
        await this.loginPage.login(user.username, user.password);
        this._currentUser = userType;

        // Update inventoryPage instance with username
        if (this._inventoryPage) {
            this._inventoryPage.setUsername(user.username);
        }
    }

    getCurrentUser(): UserType | undefined {
        return this._currentUser;
    }

    async reset() {
        this._currentUser = undefined;
        await this.page.goto('/');
    }

    isUserType(userType: UserType): boolean {
        return this._currentUser === userType;
    }

    /**
     * Click product name for normal users
     */
    async clickProductByName(productName: string) {
        return this.inventoryPage.clickProductByName(productName);
    }

    /**
     * Click product by name for problem_user (name passed explicitly)
     */
    async clickProductByNameForProblemUser(productName: string) {
        return this.inventoryPage.clickProductByNameForProblemUser(productName);
    }

    /**
     * For problem_user — manually sort products by price (desc),
     * pick the 3rd highest, click it, and return its data.
     * @deprecated Use navigateToThirdHighestPricedProduct() instead
     */
    async clickThirdHighestPricedProductForProblemUser(): Promise<InventoryProduct> {
        if (this._currentUser !== 'PROBLEM') {
            throw new Error(`clickThirdHighestPricedProductForProblemUser called, but current user is "${this._currentUser}"`);
        }

        const sorted = await this.inventoryPage.sortProductsByPriceDescendingManual();
        if (sorted.length < 3) {
            throw new Error(`Not enough products to select the third highest price`);
        }

        const targetProduct = sorted[2];
        await this.inventoryPage.clickProductByNameForProblemUser(targetProduct.name);
        return targetProduct;
    }

    /**
     * Navigates to the third highest priced product (works for both standard and problem users)
     * @returns InventoryProduct of the selected product
     */
    async navigateToThirdHighestPricedProduct(): Promise<InventoryProduct> {
        let sortedProducts: InventoryProduct[];
        
        if (this._currentUser === 'PROBLEM') {
            // For problem user, use manual sorting
            sortedProducts = await this.inventoryPage.getAllProductsSortedByPriceDesc();
        } else {
            // For standard users, try using dropdown first
            const sortResult = await this.inventoryPage.getProductsSortedByPriceDescWithFallback();
            sortedProducts = sortResult.products;
        }

        if (sortedProducts.length < 3) {
            throw new Error('Not enough products to select the third highest price');
        }

        const targetProduct = sortedProducts[2];
        await this.clickProductByName(targetProduct.name);
        return targetProduct;
    }

    /**
     * @deprecated Use navigateToThirdHighestPricedProduct() instead
     * Kept for backward compatibility
     */
    async navigateToThirdHighestPricedProductForProblemUser(): Promise<InventoryProduct> {
        if (this._currentUser !== 'PROBLEM') {
            throw new Error(`navigateToThirdHighestPricedProductForProblemUser called, but current user is "${this._currentUser}"`);
        }

        const thirdHighestPricedProduct = await this.inventoryPage.getThirdHighestPricedProduct();
        if (!thirdHighestPricedProduct) {
            throw new Error('Not enough products to identify the 3rd highest-priced product');
        }

        await this.inventoryPage.clickProductByNameForProblemUser(thirdHighestPricedProduct.name);
        return thirdHighestPricedProduct;
    }

    /**
     * Gets all products sorted by price (descending)
     * @returns Sorted array of InventoryProduct
     */
    async getAllProductsSortedByPriceDesc(): Promise<InventoryProduct[]> {
        if (this._currentUser === 'PROBLEM') {
            return this.inventoryPage.sortProductsByPriceDescendingManual();
        }
        
        const sortResult = await this.inventoryPage.getProductsSortedByPriceDescWithFallback();
        return sortResult.products;
    }

    /**
     * Gets the third highest priced product
     * @returns InventoryProduct or throws error if not enough products
     */
    async getThirdHighestPricedProduct(): Promise<InventoryProduct> {
        const thirdProduct = await this.inventoryPage.getThirdHighestPricedProduct();
        if (!thirdProduct) {
            throw new Error('Not enough products to identify the 3rd highest-priced product');
        }
        return thirdProduct;
    }

    /**
     * Clicks product by its DOM index
     */
    async clickProductByIndex(index: number): Promise<void> {
        await this.inventoryPage.clickProductByIndex(index);
    }

    /**
     * New method for problem user to navigate to third highest priced product using element references
     * @returns Object with product name and price
     */
    async navigateToThirdHighestPricedProductForProblemUserWithElements(): Promise<{name: string, price: number}> {
        if (this._currentUser !== 'PROBLEM') {
            throw new Error('This method is only for problem_user');
        }

        const thirdProduct = await this.inventoryPage.getThirdHighestPricedProductElement();
        await thirdProduct.element.locator('.inventory_item_name').click();
        
        return {
            name: thirdProduct.name,
            price: thirdProduct.price
        };
    }

    /**
     * Verifies product details match between inventory and details page
     * @param expectedName Expected product name
     * @param expectedPrice Expected product price
     */
    async verifyProductDetails(expectedName: string, expectedPrice: number): Promise<void> {
        const actualName = await this.productDetailsPage.getProductName();
        const actualPrice = await this.productDetailsPage.getProductPrice();

        expect(actualName).toBe(expectedName);
        expect(actualPrice).toBe(expectedPrice);
    }
}