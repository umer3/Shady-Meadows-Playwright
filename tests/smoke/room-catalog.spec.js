// Import Playwright's test runner and assertion tools.
const { test, expect } = require('@playwright/test');

// Import the page object that opens the room search and finds room cards.
const { RoomsPage } = require('../../pages/RoomsPage');

// Check that the room catalog displays its room options.
test('Room catalog displays room options @smoke', async ({ page }) => {
  // Create an object for the page's room-search controls.
  const rooms = new RoomsPage(page);

  // Start waiting for the room catalog request before opening the page.
  const catalogResponsePromise = page.waitForResponse((response) => {
    // Inspect the request URL to identify the room catalog request.
    const url = new URL(response.url());
    // Match the catalog request, which has no date filters.
    return url.pathname === '/ui-api/room' && !url.searchParams.has('checkin');
  });

  // Open the room section without searching dates whose availability can change.
  await rooms.navigateToRooms();
  // Wait until the site has loaded the room catalog.
  const catalogResponse = await catalogResponsePromise;
  // Confirm the catalog request succeeded.
  expect(catalogResponse.ok()).toBeTruthy();

  // Wait for the first room card, then count the catalog options.
  await expect(rooms.roomCards.first()).toBeVisible();
  const roomCount = await rooms.roomCards.count();
  // The room catalog should contain at least one room option.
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



