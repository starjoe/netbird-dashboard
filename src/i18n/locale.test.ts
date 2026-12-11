import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { translate, translateRich } from "./locale";

describe("Dashboard translations", () => {
  it("uses the chosen language for a translated message", () => {
    expect(translate("en", "Traffic Events")).toBe("Traffic Events");
    expect(translate("zh-CN", "Traffic Events")).toBe("流量事件");
  });

  it("falls back to English and substitutes values without interpreting them", () => {
    expect(translate("zh-CN", "Untranslated")).toBe("Untranslated");
    expect(translate("zh-CN", "toString")).toBe("toString");
    expect(
      translate("zh-CN", "Peer {name} approved", { name: "{name}<Dev>" }),
    ).toBe("设备「{name}<Dev>」已获批准");
  });

  it("reorders highlighted audit fields and preserves their literal values", () => {
    const message =
      "Route {name} with the {domainLabel} {destination} {rangeLabel} was deleted";
    const values = {
      name: createElement("strong", null, "Dev <lab>"),
      domainLabel: "域名",
      destination: createElement("code", null, "example.test"),
      rangeLabel: "",
    };
    expect(
      renderToStaticMarkup(
        createElement("p", null, ...translateRich("zh-CN", message, values)),
      ),
    ).toContain(
      "路由 <strong>Dev &lt;lab&gt;</strong>（域名 <code>example.test</code>）已删除",
    );
  });
});
