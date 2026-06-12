import { Page, Locator } from "@playwright/test";

export class CheckoutPage{
    readonly page: Page;
    readonly firstnameInput: Locator;
    readonly lastnameInput: Locator;
    readonly postalCodeInput: Locator;
    readonly continueButton: Locator;
    readonly finishButton: Locator;
    readonly summaryTotalLabel: Locator;
    readonly completeHeader: Locator;


    constructor(page: Page){
        this.page = page;
        this.firstnameInput = page.locator('[data-test="firstName"]');
        this.lastnameInput = page.locator('[data-test="lastName"]');
        this.postalCodeInput = page.locator('[data-test="postalCode"]');
        this.continueButton = page.locator('[data-test="continue"]');
        this.finishButton = page.locator('[data-test="finish"]');
        this.summaryTotalLabel= page.locator('.summary_total_label');
        this.completeHeader= page.locator('.complete-header');
    }

    async fillCustomerInformation(first: string, last: string, zip: string){
        await this.firstnameInput.fill(first);
        await this.lastnameInput.fill(last);
        await this.postalCodeInput.fill(zip);
        await this.continueButton.click()
    }

    async clickFinish(){
        await this.finishButton.click();
    }
}