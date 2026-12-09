import { createUniqueUser } from "@data/user.factory";
import { expect, test } from "@fixtures/test.fixture";

test.describe("Authentication UI flow", () => {
  test("TC-001: user can register a new account and log in with persisted session", async ({
    page,
    context,
    registerPage,
    loginPage,
    navbar,
  }) => {
    const user = createUniqueUser();

    await registerPage.goto();
    await registerPage.register(user);

    await expect(page.getByRole("alert")).toContainText("Registration successful!");
    await expect(page).toHaveURL(/\/login\.html$/, { timeout: 10_000 });

    await loginPage.login({
      email: user.email,
      password: user.password,
    });

    await expect(page).toHaveURL(/\/profile\.html$/, { timeout: 10_000 });
    await expect(navbar.logoutButton).toBeVisible();
    await expect(navbar.welcomeText).toContainText(user.displayedName ?? user.email);

    const cookies = await context.cookies();
    const tokenCookie = cookies.find((cookie) => cookie.name === "rolnopolToken");
    const isLoggedCookie = cookies.find((cookie) => cookie.name === "rolnopolIsLogged");

    expect(tokenCookie?.value).toBeTruthy();
    expect(isLoggedCookie?.value).toBe("true");
  });
});
