# Automated Test Coverage

| ID | Suite | Automated behavior | Test file |
|---|---|---|---|
| UI-SM-01 | UI smoke | Home page and main heading load | `tests/smoke/site-navigation.spec.js` |
| UI-SM-02 | UI smoke | Rooms navigation opens the room section | `tests/smoke/site-navigation.spec.js` |
| UI-SM-03 | UI smoke | Contact navigation opens the contact section | `tests/smoke/site-navigation.spec.js` |
| UI-SM-04 | UI smoke | Booking section shows availability search | `tests/smoke/site-navigation.spec.js` |
| UI-SM-05 | UI smoke | Location section shows property contact details | `tests/smoke/site-navigation.spec.js` |
| UI-SM-06 | UI smoke | Admin navigation opens the login form | `tests/smoke/site-navigation.spec.js` |
| UI-SM-07 | UI smoke | Availability search shows available room options | `tests/smoke/room-catalog.spec.js` |
| API-SM-01 | API smoke | Room catalog returns expected room data and fields | `tests/api/room-api.spec.js` |
| UI-REG-01 | UI regression | Availability search displays rooms for selected future dates | `tests/regression/availability-search.spec.js` |
| UI-REG-02 | UI regression | Contact form rejects an invalid email | `tests/regression/contact-validation.spec.js` |
| UI-REG-03 | UI regression | Contact form rejects a phone number that is too short | `tests/regression/contact-validation.spec.js` |
| UI-REG-04 | UI regression | Contact form rejects a short subject and empty message | `tests/regression/contact-validation.spec.js` |
| UI-REG-05 | UI regression | Contact form rejects a blank name | `tests/regression/contact-validation.spec.js` |
| UI-REG-06 | UI regression | Mobile navigation opens and reaches Contact | `tests/regression/site-ui.spec.js` |
| UI-REG-07 | UI regression | Admin rejects invalid login credentials | `tests/regression/site-ui.spec.js` |
| API-REG-01 | API regression | Invalid login credentials are rejected | `tests/api/auth-api.spec.js` |
| API-REG-02 | API regression | Booking list is denied without authentication | `tests/api/booking-api.spec.js` |
| API-REG-03 | API regression | Booking detail is denied without authentication | `tests/api/booking-api.spec.js` |
| API-REG-04 | API regression | Booking delete is denied without authentication | `tests/api/booking-api.spec.js` |
| API-REG-05 | API regression | Empty booking payload is rejected with validation errors | `tests/api/booking-api.spec.js` |
| API-REG-06 | API regression | Availability endpoint accepts a future date range | `tests/api/booking-api.spec.js` |
| API-REG-07 | API regression | Room booking summary returns date fields | `tests/api/booking-api.spec.js` |
| API-REG-08 | API regression | Checkout before check-in is rejected | `tests/api/booking-api.spec.js` |
| API-REG-09 | API regression | Same-day, zero-night stay is rejected | `tests/api/booking-api.spec.js` |
| API-REG-10 | API regression | Room 1 detail endpoint returns expected values | `tests/api/room-api.spec.js` |
| API-REG-11 | API regression | Room 2 detail endpoint returns expected values | `tests/api/room-api.spec.js` |
| API-REG-12 | API regression | Room 3 detail endpoint returns expected values | `tests/api/room-api.spec.js` |
| API-REG-13 | API regression | Non-numeric room ID returns not found | `tests/api/room-api.spec.js` |
| API-WR-01 | API write | Create, retrieve, update, and delete a sample booking | `tests/api/booking-lifecycle-api.spec.js` |

**Total: 29 cases** — 7 UI smoke, 1 API smoke, 7 UI regression, 13 API regression, and 1 API write case.
