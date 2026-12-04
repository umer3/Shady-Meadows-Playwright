// Import Playwright's test runner and assertions.
const { test, expect } = require('@playwright/test');

// This test checks that a booking list is private without a login token.
test('Booking list API denies requests without authentication @api @regression', async ({ request }) => {
  // Ask for the booking list without sending login information.
  const response = await request.get('/api/booking');
  // 403 means the server understood the request but denied access.
  expect(response.status()).toBe(403);
});

// This test checks that a single booking is also private.
test('Booking detail API denies requests without authentication @api @regression', async ({ request }) => {
  // Ask for booking number 1 without a login token.
  const response = await request.get('/api/booking/1');
  // Check that the server denies access.
  expect(response.status()).toBe(403);
});

// This test makes sure an unauthenticated caller cannot delete bookings.
test('Booking delete API denies requests without authentication @api @regression', async ({ request }) => {
  // Try deleting a deliberately nonexistent booking without a login token.
  const response = await request.delete('/api/booking/999999');
  // The API should deny the request before checking or deleting the booking.
  expect(response.status()).toBe(403);
});

// This test checks server validation when required booking fields are missing.
test('Booking API rejects an empty booking payload @api @regression', async ({ request }) => {
  // Send an empty JSON object as the booking request body.
  const response = await request.post('/api/booking', { data: {} });

  // The API should report a bad request because required fields are missing.
  expect(response.status()).toBe(400);
  // Confirm that the error response is JSON.
  expect(response.headers()['content-type']).toContain('application/json');

  // Read the JSON error response once so we can check its fields.
  const body = await response.json();
  // Check the general error name.
  expect(body.error).toBe('BAD_REQUEST');
  // Check the error code in the response body.
  expect(body.errorCode).toBe(400);
  // Check that the API tells us the first name is required.
  expect(body.fieldErrors).toContain('Firstname should not be blank');
  // Check that the API tells us the last name is required.
  expect(body.fieldErrors).toContain('Lastname should not be blank');
  // Check that the room ID must be at least 1.
  expect(body.fieldErrors).toContain('must be greater than or equal to 1');
});

// Make a YYYY-MM-DD date a chosen number of days from today.
function futureDate(daysFromToday) {
  // Create a date for the current moment.
  const date = new Date();
  // Set UTC time to midnight so the date string is consistent.
  date.setUTCHours(0, 0, 0, 0);
  // Move the date forward or backward by the requested number of days.
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  // Return just the date part, in the format the API expects.
  return date.toISOString().slice(0, 10);
}

// This read-only test asks which rooms are unavailable for one future night.
test('Booking availability API accepts a valid future date range @api @regression', async ({ request }) => {
  // Set check-in to 180 days from today.
  const checkin = futureDate(180);
  // Set check-out to the next day, making a one-night stay.
  const checkout = futureDate(181);
  // Put both dates into URL query parameters.
  const query = new URLSearchParams({ checkin, checkout });

  // Ask the API which rooms are unavailable on those dates.
  const response = await request.get(`/api/booking/unavailable?${query}`);
  // Confirm the availability request succeeded.
  expect(response.status()).toBe(200);
  // Confirm the API returned JSON.
  expect(response.headers()['content-type']).toContain('application/json');

  // Read the list of unavailable rooms from the response.
  const unavailableRooms = await response.json();
  // Confirm that the response is a list.
  expect(Array.isArray(unavailableRooms)).toBe(true);
  // Check that each item in the list contains a numeric room ID.
  for (const room of unavailableRooms) {
    expect(room.roomid).toEqual(expect.any(Number));
  }
});

// This read-only test checks the booking date summary for room 1.
test('Booking summary API returns date summaries for a room @api @regression', async ({ request }) => {
  // Ask for the booking summary for room number 1.
  const response = await request.get('/api/booking/summary?roomid=1');
  // Confirm the API request succeeded.
  expect(response.status()).toBe(200);
  // Confirm the response is JSON.
  expect(response.headers()['content-type']).toContain('application/json');

  // Read the summary from the response.
  const body = await response.json();
  // Confirm the response has a list of bookings.
  expect(Array.isArray(body.bookings)).toBe(true);
  // Check that every booking has dates in YYYY-MM-DD format.
  for (const booking of body.bookings) {
    expect(booking.bookingDates.checkin).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(booking.bookingDates.checkout).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
});

// This test checks that check-out cannot be earlier than check-in.
test('Booking API rejects checkout before check-in @api @regression', async ({ request }) => {
  // Set check-in to a date 182 days from today.
  const checkin = futureDate(182);
  // Set check-out to the day before check-in.
  const checkout = futureDate(181);

  // Submit a booking request with the invalid date order.
  const response = await request.post('/api/booking', {
    data: {
      roomid: 1, // Use room number 1.
      firstname: 'QAInvalid', // Use sample data for the required first name.
      lastname: 'DateRange', // Use sample data for the required last name.
      depositpaid: false, // Mark that no deposit has been paid.
      bookingdates: { checkin, checkout }, // Send the invalid date range.
    },
  });
  // 409 means the requested dates conflict with the booking rules.
  expect(response.status()).toBe(409);
});

// This test checks that a stay must be at least one night long.
test('Booking API rejects a zero-night date range @api @regression', async ({ request }) => {
  // Choose a future check-in date.
  const checkin = futureDate(183);
  // Use the same date for check-out, creating a zero-night stay.
  const checkout = checkin;

  // Submit the invalid, same-day booking request.
  const response = await request.post('/api/booking', {
    data: {
      roomid: 1, // Use room number 1.
      firstname: 'QAInvalid', // Use sample data for the required first name.
      lastname: 'ZeroNights', // Use sample data for the required last name.
      depositpaid: false, // Mark that no deposit has been paid.
      bookingdates: { checkin, checkout }, // Send identical dates.
    },
  });
  // 409 means the requested dates do not form a valid stay.
  expect(response.status()).toBe(409);
});
