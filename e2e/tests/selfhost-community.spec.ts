import { navigateTo } from "../helpers/auth";
import { expect, test } from "../helpers/fixtures";

test("shows Server requirements when connected to Community Edition", async ({
  dashboardAsOwner: page,
}) => {
  await page.addInitScript(() =>
    localStorage.setItem("netbird-test-edition", "oss"),
  );
  await page.route("**/api/selfhost/capabilities*", (route) =>
    route.fulfill({ status: 404, json: { code: 404, message: "Not found" } }),
  );
  await page.route("**/api/accounts", async (route) => {
    const response = await route.fetch();
    const accounts = await response.json();
    for (const account of accounts) {
      Object.assign((account.settings.extra ??= {}), {
        network_traffic_logs_enabled: true,
        peer_approval_enabled: true,
      });
    }
    return route.fulfill({ response, json: accounts });
  });

  await navigateTo(page, "/events/traffic");
  await expect(page.getByText("Server support required")).toBeVisible();
  await expect(page.getByText("Get a License")).toHaveCount(0);
  await expect(page.getByTestId("selfhost-traffic-stream")).toHaveCount(0);

  await navigateTo(page, "/settings?tab=networks");
  await expect(page.getByText("Server support required")).toBeVisible();
  await expect(page.getByTestId("traffic-events")).toHaveCount(0);
  await expect(page.getByTestId("traffic-reporting-kernel")).toHaveCount(0);

  await navigateTo(page, "/settings?tab=authentication");
  await expect(page.getByText("Server support required")).toBeVisible();
  await expect(page.getByTestId("peer-approval")).toHaveCount(0);
  await expect(page.getByTestId("user-approval-required")).toBeVisible();

  await navigateTo(page, "/events/audit");
  await expect(
    page.getByRole("button", { name: /Event Streaming.*Unavailable/ }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Event Streaming.*Unavailable/ })
    .click();
  await expect(page.getByText("Server support required")).toBeVisible();
});
