const { test, expect } = require('@playwright/test');
const { ContactPage } = require('../../pages/ContactPage');
const { AdminPage } = require('../../pages/AdminPage');

test('Mobile navigation opens and reaches Contact @regression', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const home = new (require('../../pages/HomePage').HomePage)(page);
  const contact = new ContactPage(page);
  await home.open();

  const contactLink = home.navigation.getByRole('link', { name: 'Contact', exact: true });
  await expect(contactLink).toBeHidden();
  await page.locator('.navbar-toggler').click();
  await expect(contactLink).toBeVisible();
  await contactLink.click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(contact.contactHeading).toBeVisible();
});

test('Admin rejects invalid login credentials @regression', async ({ page }) => {
  const admin = new AdminPage(page);
  await admin.open();
  const loginResponse = page.waitForResponse(
    (response) => response.status() === 401 && /auth|login/i.test(response.url()),
  );
  await admin.login('invalid-qa-user', 'invalid-password');
  await loginResponse;
  await expect(admin.invalidCredentialsMessage).toBeVisible();
});
