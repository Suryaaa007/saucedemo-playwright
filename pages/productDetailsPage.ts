import { BasePage } from './basePage';
import { Page } from '@playwright/test';

export class ProductDetailsPage extends BasePage {
    private readonly productName = '[data-test="inventory-item-name"]';
    private readonly productPrice = '.inventory_details_price';
    private readonly addToCartButton = '[data-test="add-to-cart"]';
    private readonly removeButton = '[data-test="remove"]';

    constructor(page: Page) {
        super(page);
    }

    async getProductName(): Promise<string> {
        return (await this.page.textContent(this.productName))?.trim() || '';
    }

    async getProductPrice(): Promise<number> {
        const priceText = (await this.page.textContent(this.productPrice))?.trim() || '';
        return parseFloat(priceText.replace('$', ''));
    }

    async addToCart(): Promise<void> {
        await this.page.click(this.addToCartButton);
    }

    async removeFromCart(): Promise<void> {
        await this.page.click(this.removeButton);
    }
}