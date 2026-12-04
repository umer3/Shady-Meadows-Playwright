const { test, expect } = require('@playwright/test');
const { ContactPage } = require('../../pages/ContactPage');

 test('Contact form rejects an invalid email @regression', async ({ page }) => {
  const contact = new ContactPage(page);
  await contact.openContact();
  await contact.fillForm({
    name: 'QA Automation',
    email: 'not-an-email',
    phone: '01234567890',
    subject: 'Invalid email validation',
    message: 'This is a test of email validation.',
  });
  await contact.submitForm();
  await expect(contact.contactSection).toContainText('must be a well-formed email address');
});

test('Contact form rejects a phone number that is too short @regression', async ({ page }) => {
  const contact = new ContactPage(page);
  await contact.openContact();
  await contact.fillForm({
    name: 'QA Automation',
    email: 'qa-automation@example.com',
    phone: '123',
    subject: 'Short phone validation',
    message: 'This is a test of phone validation.',
  });
  await contact.submitForm();
  await expect(contact.contactSection).toContainText('Phone must be between 11 and 21 characters.');
});

test('Contact form rejects a short subject and empty message @regression', async ({ page }) => {
  const contact = new ContactPage(page);
  await contact.openContact();
  await contact.fillForm({
    name: 'QA Automation',
    email: 'qa-automation@example.com',
    phone: '01234567890',
    subject: 'QA',
    message: '',
  });
  await contact.submitForm();
  await expect(contact.contactSection).toContainText('Subject must be between 5 and 100 characters.');
  await expect(contact.contactSection).toContainText('Message must be between 20 and 2000 characters.');
  await expect(contact.contactSection).toContainText('Message may not be blank');
});

test('Contact form rejects a blank name @regression', async ({ page }) => {
  const contact = new ContactPage(page);
  await contact.openContact();
  await contact.fillForm({
    name: '',
    email: 'qa-automation@example.com',
    phone: '01234567890',
    subject: 'Blank name validation',
    message: 'This message is long enough to pass message validation.',
  });
  await contact.submitForm();
  await expect(contact.contactSection).toContainText('Name may not be blank');
});
