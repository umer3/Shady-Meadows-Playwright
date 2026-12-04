const { expect } = require('@playwright/test');

class ContactPage {
  constructor(page) {
    this.page = page;
    this.navigation = page.locator('#navbarNav');
    this.contactHeading = page.getByRole('heading', { name: 'Send Us a Message' });
    this.nameInput = page.locator('#name');
    this.emailInput = page.locator('#email');
    this.phoneInput = page.locator('#phone');
    this.subjectInput = page.locator('#subject');
    this.messageInput = page.locator('#description');
    this.submitButton = page.getByRole('button', { name: 'Submit', exact: true });
    this.contactSection = page.locator('#contact');
  }

  async openContact() {
    await this.page.goto('/');
    await this.navigation.getByRole('link', { name: 'Contact', exact: true }).click();
    await expect(this.contactHeading).toBeVisible();
  }

  async fillForm({ name, email, phone, subject, message }) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.phoneInput.fill(phone);
    await this.subjectInput.fill(subject);
    await this.messageInput.fill(message);
  }

  async submitForm() {
    await this.submitButton.click();
  }
}

module.exports = { ContactPage };
