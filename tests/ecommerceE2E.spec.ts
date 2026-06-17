import {test,expect} from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CheckoutPage} from '../pages/CheckoutPage';
import * as testData from '../data/testData.json';
import { CartPage } from '../pages/CartPage';

test.describe('SauceDemo Masster E-commerce Framework Testing Suite', ()=>{
    let loginpPage: LoginPage;
    let inventoryPage: InventoryPage;
    let cartPage: CartPage;
    let checkoutPage: CheckoutPage;

    test.beforeEach(async({page})=>{
        loginpPage = new LoginPage(page);
        inventoryPage = new InventoryPage(page);
        cartPage = new CartPage(page);
        checkoutPage = new CheckoutPage(page);
        await loginpPage.navigate();
    });
    // Page 1: Login page test cases
    test.describe('Module 1 - Login Page Validation', () =>{
        test('TC01: Successful login with valid credentials', async({page})=>{
            await loginpPage.login(testData.credentials.validUser,testData.credentials.validPassword);
            await expect(page).toHaveURL('inventory.html');
        });
        test('TC02: Login Failure with Invalid credentials', async({page})=>{
            await loginpPage.login(testData.credentials.invalidUser,testData.credentials.invalidPassword);
            await expect(loginpPage.errorMessage).toBeVisible();
            await expect(loginpPage.errorMessage).toHaveText(/Username and password do not match/);
        });
        test('TC03: Login Failure with Locked out User Profile', async({page})=>{
            await loginpPage.login('locked_out_user',testData.credentials.validPassword);
            await expect(loginpPage.errorMessage).toBeVisible();
            await expect(loginpPage.errorMessage).toHaveText(/Sorry, this user has been locked out/);
        });
        test('TC04: Login Validation Error when password is empty', async()=>{
            await loginpPage.usernameInput.fill(testData.credentials.validUser);
            await loginpPage.loginButton.click();
            await expect(loginpPage.errorMessage).toHaveText(/Password is required/);
        });
        test('TC05: Verification of visual placeholder fields availability', async()=>{
            await expect(loginpPage.usernameInput).toHaveAttribute('placeholder','Username');
            await expect(loginpPage.passwordInput).toHaveAttribute('placeholder','Password');
        });
    });

    //Page 2: Inventory catlog page tests
    test.describe('Module 2 - Inventory Catalog Validation', ()=>{
        test.beforeEach(async()=>{
            await loginpPage.login(testData.credentials.validUser,testData.credentials.validPassword);
        });
        test('TC06: Verify title header exists on landing page', async()=>{
            await expect(inventoryPage.pageTitle).toBeVisible();
            await expect(inventoryPage.pageTitle).toHaveText('Products');
        });
        test('TC07: Adding single item increments cart badge', async()=>{
            await inventoryPage.addProductToCart(testData.products.backpack);
            await expect(inventoryPage.cartBadge).toHaveText('1');
        });
        test('TC08: Removing item updates cart badge', async()=>{
            await inventoryPage.addProductToCart(testData.products.backpack);
            await inventoryPage.removeProductFromCart(testData.products.backpack);
            await expect(inventoryPage.cartBadge).not.toBeVisible();
        });
        test('TC09: Multiple product selecction stacks cart metric count', async()=>{
            await inventoryPage.addProductToCart(testData.products.backpack);
            await inventoryPage.addProductToCart(testData.products.bikelight);
            await expect(inventoryPage.cartBadge).toHaveText('2');
        });
        test('TC10: Successful session logout from burger drawer link navigation', async({page})=>{
            await inventoryPage.logout();
            await expect(page).toHaveURL('https://www.saucedemo.com/');
        });
    });
    
    //Page 3: Shopping cart preview page tests
    test.describe('Module 3: Cart page validation',()=>{
        test.beforeEach(async()=>{
            await loginpPage.login(testData.credentials.validUser,testData.credentials.validPassword);
        });
        test('TC11: Navigation to cart page via cart icon click ', async({page})=>{
            await inventoryPage.openCart();
            await expect(page).toHaveURL('/cart.html');
        });
        test('TC012: Assert product information transfers cleanly to the cart inventory items array list', async()=>{
            await inventoryPage.addProductToCart(testData.products.backpack);
            await inventoryPage.openCart();
            await expect(cartPage.cartItems).toHaveCount(1);
        });
        test('TC013: Ability to drop items directly from inside the cart component review section', async()=>{
            await inventoryPage.addProductToCart(testData.products.backpack);
            await inventoryPage.openCart();
            await cartPage.removeButtonn.click();
        });
        test('TC14 Continue Shopping actions returns execution focus safely back to Product list catalog', async({page})=>{
            await inventoryPage.openCart();
            await cartPage.clickContinueShopping();
            await expect(page).toHaveURL('inventory.html');
        });
        test('TC15: Checkout button redirection links directly onto client forms mapping wizard steps', async({page})=>{
            await inventoryPage.addProductToCart(testData.products.backpack);
            await inventoryPage.openCart();
            await cartPage.clickCheckout();
            await expect(page).toHaveURL('/checkout-step-one.html');
        });    
    });
    
    // Page 4: Checkout process page test
    test.describe('Module 4: Checkout flow process validation', ()=>{
        test.beforeEach(async()=>{
            await loginpPage.login(testData.credentials.validUser,testData.credentials.validPassword);
            await inventoryPage.addProductToCart(testData.products.backpack);
            await inventoryPage.openCart();
            await cartPage.clickCheckout();
        });
        test('TC16: Form validation requirement triggers missing input error if first name field is absent', async()=>{
            await checkoutPage.lastnameInput.fill(testData.customerDetails.lastname);
            await checkoutPage.postalCodeInput.fill(testData.customerDetails.postalCode);
            await checkoutPage.continueButton.click();
            await expect(checkoutPage.page.locator('[data-test="error"]')).toHaveText(/Error: First Name is required/);
        });
        test('TC17: Complete Validation maps to review step two', async({page})=>{
            await checkoutPage.fillCustomerInformation(testData.customerDetails.firstname,testData.customerDetails.lastname,testData.customerDetails.postalCode);
            await expect(page).toHaveURL('/checkout-step-two.html');
        });
        test('TC18: Financial total price calculation summary details presence verification', async()=>{
            await checkoutPage.fillCustomerInformation(testData.customerDetails.firstname,testData.customerDetails.lastname,testData.customerDetails.postalCode);
            await expect(checkoutPage.summaryTotalLabel).toBeVisible();
            await expect(checkoutPage.summaryTotalLabel).toContainText('Total: $');
        });
        test('TC19: Successful final confirmation order submission', async()=>{
            await checkoutPage.fillCustomerInformation(testData.customerDetails.firstname,testData.customerDetails.lastname,testData.customerDetails.postalCode);
            await checkoutPage.clickFinish();
            await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
        });
        test('TC20: System tracking cordinates revert back directly into clean catalog layout state after final reset confirmation ', async({page})=>{
            await checkoutPage.fillCustomerInformation(testData.customerDetails.firstname,testData.customerDetails.lastname,testData.customerDetails.postalCode);
            await checkoutPage.clickFinish();
            await page.locator('[data-test="back-to-products"]').click();
            await expect(page).toHaveURL('inventory.html');
        });
    });
});