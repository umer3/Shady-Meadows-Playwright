// Import Playwright's test runner and assertion tools.
const { test, expect } = require('@playwright/test');

// This is the login route that gives us permission to manage bookings.
const loginPath = '/api/auth/login';

// Return a date a chosen number of days from today, in the API's YYYY-MM-DD format.
function dateAfter(daysFromToday) {
  // Start with today's date.
  const date = new Date();
  // Set the time to UTC midnight so date formatting is consistent.
  date.setUTCHours(0, 0, 0, 0);
  // Move forward by the requested number of days.
  date.setUTCDate(date.getUTCDate() + daysFromToday);
  // Return only the date, such as 2027-12-03.
  return date.toISOString().slice(0, 10);
}

// Ask the API which rooms are already booked for these dates.
async function getUnavailableRooms(request, checkin, checkout) {
  // Add the dates to the request URL as query parameters.
  const query = new URLSearchParams({ checkin, checkout });
  // Send the availability request.
  const response = await request.get(`/api/booking/unavailable?${query}`);
  // Confirm the API returned a successful response.
  expect(response.status()).toBe(200);
  // Return the list of unavailable rooms.
  return await response.json();
}

// Check if one particular room can be booked on the chosen dates.
async function isRoomAvailable(request, roomId, checkin, checkout) {
  // Get the rooms that are already unavailable.
  const unavailableRooms = await getUnavailableRooms(request, checkin, checkout);
  // The room is available when its ID is not in that list.
  return !unavailableRooms.some((room) => room.roomid === roomId);
}

// Find a room that is free for the initial booking dates.
async function findFreeRoomId(request, checkin, checkout) {
  // Ask which rooms are unavailable for these dates.
  const unavailableRooms = await getUnavailableRooms(request, checkin, checkout);
  // Get the list of rooms the site offers.
  const catalogResponse = await request.get('/api/room');
  // Confirm that the room catalog request succeeded.
  expect(catalogResponse.status()).toBe(200);
  // Read the room list from the response.
  const catalog = await catalogResponse.json();
  // Pick the first catalog room that is not unavailable.
  const freeRoom = catalog.rooms.find((room) =>
    !unavailableRooms.some((unavailableRoom) => unavailableRoom.roomid === room.roomid));
  // Fail clearly if every room is booked on these dates.
  expect(freeRoom).toBeDefined();
  // Return the selected room's ID.
  return freeRoom.roomid;
}

// This test creates a sample booking, checks it, updates it, and removes it.
test('Booking API supports create, retrieve, update, and delete @api @api-write', async ({ request }) => {
  // Use configured test credentials, or the public demo's training credentials.
  const username = process.env.API_USERNAME || 'admin';
  const password = process.env.API_PASSWORD || 'password';
  // Make a unique suffix so this sample booking can be identified.
  const uniqueSuffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`.slice(-8);
  // Choose a one-night stay about a year from now.
  const checkin = dateAfter(365);
  const checkout = dateAfter(366);
  // Prepare generic sample data for the booking API.
  const booking = {
    roomid: 1, // This is replaced with a room that is available.
    firstname: `QA${uniqueSuffix}`, // Use a unique sample first name.
    lastname: `Auto${uniqueSuffix}`, // Use a unique sample last name.
    depositpaid: true, // Mark the sample booking as having a deposit.
    bookingdates: { checkin, checkout }, // Add the selected stay dates.
  };
  // Keep the new booking ID here so cleanup can delete it if needed.
  let bookingId;
  let authHeaders;
  try {
    // Log in so later requests can manage bookings.
    const loginResponse = await request.post(loginPath, {
      data: { username, password },
    });
    // Confirm login succeeded.
    expect(loginResponse.status()).toBe(200);
    // Read the authentication cookie returned in the response headers.
    const setCookie = loginResponse.headers()['set-cookie'];
    // Keep only the token cookie, without attributes such as Path.
    const tokenCookie = setCookie?.split(';', 1)[0];
    // Confirm login returned the cookie required for protected requests.
    expect(tokenCookie).toMatch(/^token=.+/);
    // Send that cookie with protected booking requests.
    authHeaders = { Cookie: tokenCookie };

    // Find a room that is free for the first set of future dates.
    booking.roomid = await findFreeRoomId(request, checkin, checkout);

    // Create the sample booking.
    const createResponse = await request.post('/api/booking', { data: booking });
    // Confirm the API created it.
    expect(createResponse.status()).toBe(201);
    // Read the ID the server assigned to the new booking.
    const createdBooking = await createResponse.json();
    bookingId = createdBooking.bookingid;
    // Confirm the ID is a number so we can use it in later requests.
    expect(bookingId).toEqual(expect.any(Number));

    // Retrieve the booking using the ID returned by the API.
    const getResponse = await request.get(`/api/booking/${bookingId}`, { headers: authHeaders });
    // Confirm the booking was found.
    expect(getResponse.status()).toBe(200);
    // Read the saved booking details.
    const retrievedBooking = await getResponse.json();
    // Check that the saved details match what we submitted.
    expect(retrievedBooking.bookingid).toBe(bookingId);
    expect(retrievedBooking.roomid).toBe(booking.roomid);
    expect(retrievedBooking.firstname).toBe(booking.firstname);
    expect(retrievedBooking.lastname).toBe(booking.lastname);
    expect(retrievedBooking.bookingdates.checkin).toBe(checkin);
    expect(retrievedBooking.bookingdates.checkout).toBe(checkout);

    // Find a different future date range that is free for the same room.
    let updatedDates;
    for (let daysAhead = 370; daysAhead < 400; daysAhead += 2) {
      // Set candidate check-in and check-out dates.
      const candidateCheckin = dateAfter(daysAhead);
      const candidateCheckout = dateAfter(daysAhead + 1);
      // Stop searching when the room is available on these dates.
      if (await isRoomAvailable(request, booking.roomid, candidateCheckin, candidateCheckout)) {
        updatedDates = { checkin: candidateCheckin, checkout: candidateCheckout };
        break;
      }
    }
    // Make sure we found an available date range before updating the booking.
    expect(updatedDates).toBeDefined();

    // Copy the original booking, then change its name and dates.
    const updatedBooking = {
      ...booking, // Keep the room and deposit details the same.
      firstname: `Up${uniqueSuffix}`, // Change the first name to prove the update worked.
      bookingdates: updatedDates, // Move the booking to available dates.
    };
    // Send the updated booking to the API.
    const updateResponse = await request.put(`/api/booking/${bookingId}`, {
      data: updatedBooking,
      headers: authHeaders,
    });
    // Confirm the update succeeded.
    expect(updateResponse.status()).toBe(200);
    // Confirm the update response refers to the same booking.
    expect((await updateResponse.json()).bookingid).toBe(bookingId);

    // Retrieve the booking again to check the saved update.
    const verifyUpdateResponse = await request.get(`/api/booking/${bookingId}`, { headers: authHeaders });
    // Confirm the booking still exists.
    expect(verifyUpdateResponse.status()).toBe(200);
    // Read the changed booking details.
    const savedUpdate = await verifyUpdateResponse.json();
    // Confirm the new name and dates were saved.
    expect(savedUpdate.firstname).toBe(updatedBooking.firstname);
    expect(savedUpdate.bookingdates.checkin).toBe(updatedDates.checkin);
    expect(savedUpdate.bookingdates.checkout).toBe(updatedDates.checkout);

    // Save the ID so we can check the booking after deletion.
    const deletedBookingId = bookingId;
    // Delete the sample booking now that its create, read, and update checks passed.
    const deleteResponse = await request.delete(`/api/booking/${deletedBookingId}`, { headers: authHeaders });
    // Confirm the API accepted the deletion.
    expect(deleteResponse.status()).toBe(202);
    // Clear the cleanup ID because the booking has now been deleted.
    bookingId = undefined;

    // Try to retrieve the deleted booking.
    const deletedResponse = await request.get(`/api/booking/${deletedBookingId}`, { headers: authHeaders });
    // Confirm that the deleted booking is no longer found.
    expect(deletedResponse.status()).toBe(404);
  } finally {
    // If a failure happened before the normal delete, try to clean up the sample booking.
    if (bookingId !== undefined) {
      // Delete the booking that was created earlier in this test.
      const cleanupResponse = await request.delete(`/api/booking/${bookingId}`, { headers: authHeaders });
      // Accept 202 if it was deleted now, or 404 if it was already gone.
      expect([202, 404]).toContain(cleanupResponse.status());
    }
  }
});


