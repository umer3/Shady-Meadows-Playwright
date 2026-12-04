// Import Playwright's test runner and assertion tools.
const { test, expect } = require('@playwright/test');

// Check the public list of all rooms.
test('Room catalog API returns the expected room data @api @smoke', async ({ request }) => {
  // Ask the API for the room catalog.
  const response = await request.get('/api/room');
  // Confirm the request succeeded.
  expect(response.status()).toBe(200);
  // Confirm the response contains JSON.
  expect(response.headers()['content-type']).toContain('application/json');

  // Read the response body as JSON.
  const body = await response.json();
  // Confirm that the API returned a rooms list.
  expect(Array.isArray(body.rooms)).toBe(true);
  // This demo site currently provides three room options.
  expect(body.rooms).toHaveLength(3);
  // Confirm the expected room categories are present.
  expect(body.rooms.map((room) => room.type)).toEqual(['Single', 'Double', 'Suite']);

  // Check the important fields on every room in the list.
  for (const room of body.rooms) {
    // A room ID should be a number.
    expect(room.roomid).toEqual(expect.any(Number));
    // A room name should be text.
    expect(room.roomName).toEqual(expect.any(String));
    // A room price should be a number greater than zero.
    expect(room.roomPrice).toEqual(expect.any(Number));
    expect(room.roomPrice).toBeGreaterThan(0);
    // Accessibility should be true or false.
    expect(room.accessible).toEqual(expect.any(Boolean));
    // Description and image fields should contain text.
    expect(room.description).toEqual(expect.any(String));
    expect(room.image).toEqual(expect.any(String));
    // Features should be a non-empty list.
    expect(Array.isArray(room.features)).toBe(true);
    expect(room.features.length).toBeGreaterThan(0);
  }
});

// Expected room values used to check each room's detail endpoint.
const expectedRooms = [
  { roomid: 1, roomName: '101', type: 'Single', roomPrice: 100 },
  { roomid: 2, roomName: '102', type: 'Double', roomPrice: 150 },
  { roomid: 3, roomName: '103', type: 'Suite', roomPrice: 225 },
];

// Create one separate test for each room in the list above.
for (const expectedRoom of expectedRooms) {
  // Check the API response for this room ID.
  test(`Room detail API returns room ${expectedRoom.roomid} @api @regression`, async ({ request }) => {
    // Ask for this room's details.
    const response = await request.get(`/api/room/${expectedRoom.roomid}`);
    // Confirm the request succeeded and returned JSON.
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    // Read the room details from the response.
    const room = await response.json();
    // Compare the identifying details with the expected room data.
    expect(room.roomid).toBe(expectedRoom.roomid);
    expect(room.roomName).toBe(expectedRoom.roomName);
    expect(room.type).toBe(expectedRoom.type);
    expect(room.roomPrice).toBe(expectedRoom.roomPrice);
    // Check that the other fields have the correct kinds of values.
    expect(room.accessible).toEqual(expect.any(Boolean));
    expect(room.description).toEqual(expect.any(String));
    expect(room.image).toEqual(expect.any(String));
    expect(Array.isArray(room.features)).toBe(true);
  });
}

// Check that a room ID that is not a number is rejected.
test('Room detail API returns not found for a non-numeric room ID @api @regression', async ({ request }) => {
  // Send a request using text instead of a room number.
  const response = await request.get('/api/room/not-a-number');
  // Confirm the API returns a not-found status.
  expect(response.status()).toBe(404);

  // Read the error details returned by the API.
  const body = await response.json();
  // Confirm the error body also identifies this as a 404 Not Found.
  expect(body.status).toBe(404);
  expect(body.error).toBe('Not Found');
});
