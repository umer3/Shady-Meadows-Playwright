const { expect } = require('@playwright/test');

class RoomsPage {
  constructor(page) {
    this.page = page;
    this.navigation = page.locator('#navbarNav');
    this.availabilityButton = page.getByRole('button', {
      name: 'Check Availability',
      exact: true,
    });
    this.dateInputs = page.locator('#booking input');
    this.roomsSection = page.locator('#rooms');
    this.roomCards = this.roomsSection.locator('.card');
  }

  async navigateToRooms() {
    await this.page.goto('/');
    await this.navigation.getByRole('link', { name: 'Rooms', exact: true }).click();
    await expect(this.roomsSection.getByRole('heading', { name: 'Our Rooms' })).toBeVisible();
  }

  async searchAvailability() {
    await this.page.goto('/');
    await this.availabilityButton.click();
  }

  async searchAvailabilityForDates(checkIn, checkOut) {
    await this.page.goto('/');
    await this.dateInputs.nth(0).fill(checkIn);
    await this.dateInputs.nth(1).fill(checkOut);
    await this.availabilityButton.click();
  }
}

module.exports = { RoomsPage };
