// Import Playwright's test runner and assertion tools.
const { test, expect } = require('@playwright/test');

// This is the same login URL used by the website's admin screen.
const loginPath = '/ui-api/auth/login';

// Check that incorrect login information is rejected.
test('Auth API rejects invalid credentials @api @regression', async ({ request }) => {
  // Send deliberately incorrect username and password values.
  const response = await request.post(loginPath, {
    data: {
      username: 'invalid-qa-user',
      password: 'invalid-qa-password',
    },
  });

  // Confirm the API says the login is unauthorized.
  expect(response.status()).toBe(401);
  // Confirm that a failed login did not create a token cookie.
  expect(response.headers()['set-cookie'] || '').not.toMatch(/token=/i);
});
