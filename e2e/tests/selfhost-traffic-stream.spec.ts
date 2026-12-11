import { navigateTo } from "../helpers/auth";
import { expect, test } from "../helpers/fixtures";

test("Self-hosted event streaming reports the saved webhook state", async ({
  dashboardAsOwner: page,
}) => {
  let enabled = false;
  await page.addInitScript(() =>
    localStorage.setItem("netbird-test-edition", "oss"),
  );
  await page.route("**/api/selfhost/capabilities*", (route) =>
    route.fulfill({
      json: {
        traffic_events: true,
        peer_approval: true,
        webhook_configured: true,
        webhook_enabled: enabled,
      },
    }),
  );
  await page.route("**/api/events/network-traffic?*", (route) =>
    route.fulfill({
      json: {
        page: 1,
        page_size: 10,
        total_pages: 0,
        total_records: 0,
        data: [],
      },
    }),
  );
  await page.route("**/api/selfhost/traffic-stream*", (route) => {
    expect(route.request().method()).toBe("PUT");
    enabled = route.request().postDataJSON().enabled;
    return route.fulfill({ json: { enabled } });
  });

  await navigateTo(page, "/events/traffic");
  const toggle = page.getByTestId("selfhost-traffic-stream");
  await expect(toggle).toHaveAttribute("data-state", "unchecked");
  await expect(
    page.getByText("Available with an Enterprise license"),
  ).toHaveCount(0);
  await toggle.click();
  await expect(toggle).toHaveAttribute("data-state", "checked");
  await page.reload();
  await expect(toggle).toHaveAttribute("data-state", "checked");
  await toggle.click();
  await expect(toggle).toHaveAttribute("data-state", "unchecked");
});
