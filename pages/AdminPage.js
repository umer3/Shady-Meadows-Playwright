class AdminPage {
  constructor(page) {
    this.page = page;
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.getByRole('button', { name: 'Login', exact: true });
    this.invalidCredentialsMessage = page.getByText('Invalid credentials', { exact: true });
  }

  async open() {
    await this.page.goto('/admin');
  }

  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

module.exports = { AdminPage };
