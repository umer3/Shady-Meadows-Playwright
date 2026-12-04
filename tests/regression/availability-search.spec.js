// Get Playwright's test function and assertion tools.
const { test, expect } = require('@playwright/test');

// Get the page object that contains the room-search controls.
const { RoomsPage } = require('../../pages/RoomsPage');

// Define one browser test for searching with future dates.
test('Availability search displays rooms for selected future dates @regression', async ({ page }) => {
  // Create an object for the rooms page and its controls.
  const rooms = new RoomsPage(page);

  // Start with today's date.
  const checkIn = new Date();
  // Move check-in to seven days from today.
  checkIn.setDate(checkIn.getDate() + 7);

  // Copy check-in so changing check-out does not change check-in.
  const checkOut = new Date(checkIn);
  // Make the stay one night long.
  checkOut.setDate(checkOut.getDate() + 1);

  // Format dates as DD/MM/YYYY, which is what the website's fields expect.
  const formatDate = (date) =>
    `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`;
  // Convert check-in date to the website's text format.
  const checkInText = formatDate(checkIn);
  // Convert check-out date to the website's text format.
  const checkOutText = formatDate(checkOut);

  // Start waiting for the search request before clicking, so we do not miss it.
  const searchResponsePromise = page.waitForResponse((response) => {
    // Turn the response URL into a URL object so we can inspect its path and parameters.
    const url = new URL(response.url());
    // Match the room-search API request that includes both selected dates.
    return (
      url.pathname === '/ui-api/room' &&
      url.searchParams.has('checkin') &&
      url.searchParams.has('checkout')
    );
  });

  // Fill the dates and click the site's Check Availability button.
  await rooms.searchAvailabilityForDates(checkInText, checkOutText);
  // Wait for the completed search before checking the dynamic room list.
  const searchResponse = await searchResponsePromise;
  // Confirm the API request succeeded.
  expect(searchResponse.ok()).toBeTruthy();
  // Confirm at least one room is available for these dates.
  const roomCount = await rooms.roomCards.count();
  expect(roomCount).toBeGreaterThan(0);
  // Confirm the check-in field kept the date we selected.
  await expect(rooms.dateInputs.nth(0)).toHaveValue(checkInText);
  // Confirm the check-out field kept the date we selected.
  await expect(rooms.dateInputs.nth(1)).toHaveValue(checkOutText);

  // Confirm the search results show the Single room option.
  await expect(rooms.roomCards.first()).toContainText('Single');
});

