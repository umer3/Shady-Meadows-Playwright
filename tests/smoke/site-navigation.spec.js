const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../pages/HomePage');
const { RoomsPage } = require('../../pages/RoomsPage');
const { ContactPage } = require('../../pages/ContactPage');
const { AdminPage } = require('../../pages/AdminPage');

test('Home page and main heading load @smoke', async ({ page }) => {
  const home = new HomePage(page);
  await home.open();
  await home.expectLoaded();
});

test('Rooms navigation opens the room section @smoke', async ({ page }) => {
  const home = new HomePage(page);
  const rooms = new RoomsPage(page);
  await home.open();
  await home.navigateTo('Rooms');
  await expect(page).toHaveURL(/#rooms$/);
  await expect(rooms.roomsSection.getByRole('heading', { name: 'Our Rooms' })).toBeVisible();
});

test('Contact navigation opens the contact section @smoke', async ({ page }) => {
  const home = new HomePage(page);
  const contact = new ContactPage(page);
  await home.open();
  await home.navigateTo('Contact');
  await expect(page).toHaveURL(/#contact$/);
  await expect(contact.contactHeading).toBeVisible();
});

test('Booking section exposes availability search @smoke', async ({ page }) => {
  const home = new HomePage(page);
  const rooms = new RoomsPage(page);
  await home.open();
  await home.navigateTo('Booking');

  await expect(
    page.getByRole('heading', { name: 'Check Availability & Book Your Stay' })
  ).toBeVisible();
  await expect(rooms.availabilityButton).toBeVisible();
  await expect(rooms.dateInputs).toHaveCount(2);
});

test('Location section shows the property contact details @smoke', async ({ page }) => {
  const home = new HomePage(page);
  await home.open();
  await home.navigateTo('Location');

  const location = page.locator('#location');
  await expect(location.getByRole('heading', { name: 'Our Location' })).toBeVisible();
  await expect(location).toContainText('Shady Meadows B&B');
  await expect(location).toContainText('012345678901');
});

test('Admin navigation opens the login form @smoke', async ({ page }) => {
  const home = new HomePage(page);
  const admin = new AdminPage(page);
  await home.open();
  await home.navigateTo('Admin');

  await expect(page).toHaveURL(/\/admin$/);
  await expect(admin.usernameInput).toBeVisible();
  await expect(admin.passwordInput).toBeVisible();
  await expect(admin.loginButton).toBeVisible();
});
