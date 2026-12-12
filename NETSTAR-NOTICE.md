# NetStar Dashboard

Independent maintenance by starjoe, based on [NetBird Dashboard](https://github.com/netbirdio/dashboard).
The original authors and contributors retain their copyrights. References to
the NetBird client and WireGuard identify compatible software and protocols.

2026-12-12 · Changes include localization, peer approval controls, traffic
and audit event views, NetStar branding, React state and navigation fixes,
and build and source distribution.

- Dashboard and its modifications are covered by the GNU Affero General
  Public License v3. See `LICENSE` and `AUTHORS`. The license includes
  warranty and liability disclaimers in §§15–16.
- `src/utils/wireguard.ts` carries its own `GPL-2.0` notice, which means
  [GPL-2.0-only](https://spdx.org/licenses/GPL-2.0.html). See `GPL-2.0-only.txt`. The [upstream browser client change](https://github.com/netbirdio/dashboard/pull/490)
  includes this TypeScript adaptation of the [WireGuard Tools JavaScript key generator](https://git.zx2c4.com/wireguard-tools/tree/contrib/keygen-html/wireguard.js).
  It creates keys in the browser for remote access. The WireGuard Go
  implementation and the JavaScript generator have separate licenses.
- The browser bundle combines this code with AGPLv3 code. GNU lists
  [GPLv2 and AGPLv3 as incompatible](https://www.gnu.org/licenses/license-list.html#AGPLv3.0).
  Confirm additional permission covering downstream redistribution or
  replace the implementation before distributing this combination.
- See `licenses/THIRD-PARTY.txt` in the static export for package terms
  and the Inter font's SIL Open Font License 1.1.

Keep copyright notices, license texts, disclaimers and dated modification
notices. Provide corresponding source with binary downloads under AGPLv3 §6,
and prominently offer all remote users free access to the source of the
running modified version under §13. Include the scripts used to build it.

## 中文说明

NetStar 由 starjoe 基于 NetBird Dashboard 独立维护。2026 年 12 月 12 日的修改涉及
本地化、设备审批、流量与审计事件、品牌、界面状态与导航修复、镜像和源码交付。Dashboard 适用 AGPLv3。
远程访问使用的 `src/utils/wireguard.ts` 由 NetBird 官方 Dashboard 在 PR #490 中引入，
源自 WireGuard Tools 的浏览器密钥生成示例。该文件单独声明仅限 GPLv2。
后端依赖的 WireGuard Go 实现采用 MIT，许可范围仅覆盖对应代码。
仅限 GPLv2 的浏览器代码与 AGPLv3 控制台组合分发存在许可兼容风险。对外分发前应确认额外授权覆盖下游，或换用许可兼容的实现。
分发时保留版权、许可、免责声明和修改日期，随二进制提供对应源码与构建脚本，
并向所有远程用户显著提供当前修改版的免费源码入口。
