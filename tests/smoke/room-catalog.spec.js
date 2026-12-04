// Import Playwright's test runner and assertion tools.
const { test, expect } = require('@playwright/test');

// Import the page object that opens the room search and finds room cards.
const { RoomsPage } = require('../../pages/RoomsPage');

// Check that the availability search displays room options.
test('Availability search shows available room options @smoke', async ({ page }) => {
  // Create an object for the page's room-search controls.
  const rooms = new RoomsPage(page);

  // Start waiting for the availability request before clicking the button.
  const searchResponsePromise = page.waitForResponse((response) => {
    // Inspect the request URL to identify the room search.
    const url = new URL(response.url());
    // Match the search request that includes both selected dates.
    return (
      url.pathname === '/ui-api/room' &&
      url.searchParams.has('checkin') &&
      url.searchParams.has('checkout')
    );
  });

  // Open the website and click Check Availability.
  await rooms.searchAvailability();
  // Wait until the website has finished loading the search results.
  const searchResponse = await searchResponsePromise;
  // Confirm the availability request succeeded.
  expect(searchResponse.ok()).toBeTruthy();

  // Wait for the first room result, then count how many are available.
  await expect(rooms.roomCards.first()).toBeVisible();
  const roomCount = await rooms.roomCards.count();
  // At least one room should be available for the displayed search.
  expect(roomCount).toBeGreaterThan(0);

  // Check each room card that the search returned.
  for (let index = 0; index < roomCount; index += 1) {
    // Select one room card from the results.
    const roomCard = rooms.roomCards.nth(index);
    // Read that card's room name.
    const roomName = await roomCard.getByRole('heading').innerText();
    // Only the site's three known room categories should be displayed.
    expect(['Single', 'Double', 'Suite']).toContain(roomName);
    // Every card should show a nightly price label.
    await expect(roomCard).toContainText('per night');
  }
});



