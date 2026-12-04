const { expect } = require('@playwright/test');

class HomePage {
  constructor(page) {
    this.page = page;
    this.navigation = page.locator('#navbarNav');
    this.welcomeHeading = page.getByRole('heading', {
      name: 'Welcome to Shady Meadows B&B',
    });
  }

  async open() {
    await this.page.goto('/');
  }

  async navigateTo(sectionName) {
    await this.navigation.getByRole('link', { name: sectionName, exact: true }).click();
  }

  async expectLoaded() {
    await expect(this.page).toHaveTitle(/Restful-booker-platform demo/);
    await expect(this.welcomeHeading).toBeVisible();
  }
}

module.exports = { HomePage };
