import { navigateTo } from "../helpers/auth";
import { expect, test } from "../helpers/fixtures";

test("loads an additional language and retains it on a fresh page", async ({
  dashboardAsOwner: page,
}) => {
  await page.route("**/api/networks", (route) => route.fulfill({ json: [] }));
  await navigateTo(page, "/networks");
  await page.evaluate(() => localStorage.setItem("netbird-locale", "en"));
  await page.reload();

  const account = page.getByTestId("user-dropdown");
  await account.click();
  await page.getByRole("menuitem", { name: "Language", exact: true }).hover();
  await page
    .getByRole("menuitemradio", { name: "Français", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Réseaux", exact: true }),
  ).toBeVisible();
  await expect(page.getByTestId("add-network")).toHaveText("Ajouter un réseau");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(
    page.getByRole("heading", { name: "Créer un réseau", exact: true }),
  ).toBeVisible();

  await account.click();
  await page.getByRole("menuitem", { name: "Langue", exact: true }).hover();
  await page
    .getByRole("menuitemradio", { name: "日本語", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "ネットワークリソース", exact: true }),
  ).toBeVisible();
  await page.getByTestId("add-network").click();
  await expect(page.getByTestId("submit-network")).toHaveText(
    "ネットワークを追加",
  );
});

test("translates networks, the empty state, and the new network form", async ({
  dashboardAsOwner: page,
}) => {
  await page.route("**/api/networks", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/routes", (route) => route.fulfill({ json: [] }));
  await navigateTo(page, "/networks");
  await page.evaluate(() => localStorage.setItem("netbird-locale", "en"));
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Networks", exact: true }),
  ).toBeVisible();

  await expect(page.locator("[data-header]")).toContainText("NetStar");
  await expect(
    page.getByRole("link", { name: "Source & licenses", exact: true }),
  ).toHaveAttribute("href", "/licenses/index.html");

  const account = page.getByTestId("user-dropdown");
  await account.click();
  await page.getByRole("menuitem", { name: "Language", exact: true }).hover();
  await page.getByRole("menuitemradio", { name: "简体中文" }).click();
  await expect(
    page.getByRole("heading", { name: "网络资源", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "源码与许可", exact: true }),
  ).toHaveAttribute("href", "/licenses/index.html");
  await expect(
    page.getByText(
      "访问局域网和 VPC 中的内部资源，无需在每台设备上安装 NetBird。",
    ),
  ).toBeVisible();
  await expect(page.getByPlaceholder("按网络名称或描述搜索…")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "创建网络", exact: true }),
  ).toBeVisible();

  await page.getByTestId("add-network").click();
  const form = page.getByRole("dialog");
  await expect(form.getByText("网络名称", { exact: true })).toBeVisible();
  await expect(form.getByTestId("network-name-input")).toHaveAttribute(
    "placeholder",
    "例如：办公室网络",
  );
  await expect(form.getByTestId("submit-network")).toHaveText("添加网络");
  await page.keyboard.press("Escape");

  for (const [path, title] of [
    ["/access-control", "访问控制策略"],
    ["/network-routes", "路由"],
    ["/dns/zones", "区域"],
    ["/groups", "分组"],
    ["/settings?tab=setup-keys", "注册密钥"],
  ]) {
    await navigateTo(page, path);
    await expect(
      page.getByRole("heading", { name: title, exact: true }).first(),
    ).toBeVisible();
  }
  await navigateTo(page, "/network-routes");
  await expect(
    page.getByRole("heading", { name: "创建路由", exact: true }),
  ).toBeVisible();
});

test("switches Dashboard language and keeps the selection on reload", async ({
  dashboardAsOwner: page,
}) => {
  // This test covers the event edition's labels even on a Community test server.
  await page.route("**/api/selfhost/capabilities*", (route) =>
    route.fulfill({ json: { peer_approval: true, traffic_events: true } }),
  );
  await navigateTo(page, "/peers");
  await page.evaluate(() => localStorage.removeItem("netbird-locale"));
  await page.reload();
  const account = page.getByTestId("user-dropdown");
  await expect(page.getByRole("heading", { name: /Peers/ })).toBeVisible();
  await account.click();
  await page.getByRole("menuitem", { name: "Language" }).hover();
  await page.getByRole("menuitemradio", { name: "简体中文" }).click();
  await expect(page.getByRole("heading", { name: /设备/ })).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await expect(page.getByRole("heading", { name: /设备/ })).toBeVisible();
  await page.route("**/api/events/audit", (route) =>
    route.fulfill({
      json: [
        {
          id: 1,
          timestamp: new Date().toISOString(),
          activity: "Peer approved",
          activity_code: "peer.approve",
          meta: { ip: "100.64.0.10" },
        },
      ],
    }),
  );
  await navigateTo(page, "/events/audit");
  await expect(page.getByText(/NetBird IP 为.*的设备已获批准/)).toBeVisible();
  await navigateTo(page, "/settings?tab=authentication");
  await expect(page.getByRole("heading", { name: "身份验证" })).toBeVisible();
  await expect(
    page.getByText("新注册的设备需要管理员批准后才能访问网络。"),
  ).toBeVisible();
  await navigateTo(page, "/settings?tab=networks");
  await expect(page.getByText("仅采集指定分组")).toBeVisible();
  await navigateTo(page, "/events/traffic");
  await expect(
    page.getByRole("heading", { name: "流量事件", exact: true }).first(),
  ).toBeVisible();
  await account.click();
  await page.getByRole("menuitem", { name: "界面语言" }).hover();
  await page.getByRole("menuitemradio", { name: "English" }).click();
  await expect(
    page.getByRole("heading", { name: "Traffic Events", exact: true }).first(),
  ).toBeVisible();
});
