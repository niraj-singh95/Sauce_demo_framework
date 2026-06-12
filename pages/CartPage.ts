import { Page,Locator } from "@playwright/test";

export class CartPage{
    readonly page: Page;
    readonly cartItems: Locator;
    readonly removeButtonn: Locator;
    readonly continueShoppingButton: Locator;
    readonly checkoutButton: Locator;
    
    constructor(page: Page){
        this.page=page;
        this.cartItems=page.locator('.cart_item');
        this.removeButtonn= page.locator('.btn_secondary.cart_button');
        this.continueShoppingButton= page.locator('[data-test="continue-shopping"]');
        this.checkoutButton= page.locator('[data-test="checkout"]');
    }

    async clickCheckout(){
        await this.checkoutButton.click();
    }

    async clickContinueShopping(){
        await this.continueShoppingButton.click();
    }
}