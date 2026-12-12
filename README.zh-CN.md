<img src="netstar.png" width="64" alt="">

# NetStar Dashboard

[English](README.md) · **简体中文**

## 自托管事件版

NetStar 由 starjoe 基于 [NetBird Dashboard](https://github.com/netbirdio/dashboard) 独立维护。

Dashboard 管理设备、网络资源、访问策略和 DNS。配套 Server 提供流量事件、流量与审计事件的 HTTPS Webhook 推送，以及新注册设备审批。独立的 `netbird-events` 服务负责接收、存储和推送事件。[配套 Server 仓库](https://github.com/starjoe/netstar-server)

在右上角头像菜单选择 **Language / 界面语言**。浏览器会记住你的选择。支持英文、简体中文、繁体中文、西班牙语、法语、德语、巴西葡萄牙语、日语和韩语。

翻译覆盖常用管理页面、设备审批、流量事件和审计事件。缺词时回退英文。设备名、策略名和日志原始值按原样显示。

### 搭配官方社区版 Server

在官方 Compose 项目中可以只替换 `dashboard` 镜像，沿用原 `dashboard.env`、登录提供方及 Management 地址。多语言和设备、策略、DNS、审计事件等常规管理功能可继续使用官方社区版 Server。

流量事件、HTTPS 事件推送和设备审批需要后端支持。连接官方社区版时，相关设置位置会提示需要服务端支持。配套自托管事件版提供这些功能，流量记录和推送按需配置事件服务及 Webhook 目的地址。官方企业版以其服务端已开启的能力为准。[官方版本对照](https://docs.netbird.io/selfhosted/enterprise)

### 覆盖升级官方自托管部署

Compose 覆盖文件适用于包含 `netbird-server` 和 `dashboard` 的单组织部署。上游基线是 Dashboard `v2.101.0` 和 Server `v0.85.0`。较旧的环境先按官方路径升到对应基线。现网版本较新时使用同一上游版本的扩展构建。[NetBird 官方升级指南](https://docs.netbird.io/selfhosted/maintenance/upgrade)

1. 备份原 Compose 文件、配置和 Management 数据。沿用原 Compose 项目、域名、登录提供方、`dashboard.env` 和 Management 数据卷。[NetBird 官方备份指南](https://docs.netbird.io/selfhosted/maintenance/backup)
2. 导入 Dashboard 镜像和 Server 的两个镜像。从 Server 构建对应的提交复制 `compose.events.split.yaml` 到原 Compose 目录。在 `.env` 将 `NETBIRD_DOMAIN` 设为原域名。首次接入事件服务时，将 `openssl rand -base64 32` 的输出写入 `NB_SELFHOST_FLOW_SECRET`。
3. 在原 Compose 目录校验覆盖文件并重建服务。

   ```sh
   docker compose -f docker-compose.yml -f compose.events.split.yaml config --quiet
   docker compose -f docker-compose.yml -f compose.events.split.yaml up -d --pull never netbird-server netbird-events dashboard
   ```

4. 使用原账号登录，确认设备、策略和注册密钥，再按需启用事件或审批。旧版迁移、自有反向代理和回滚步骤见 [完整部署与迁移指南](https://github.com/starjoe/netstar-server/blob/selfhost-traffic/SELFHOST.md#从官方自托管覆盖升级)。

### 上游同步与 Docker 镜像

上游稳定版合入二开分支后，每小时的同步任务会用同名标签准备源码 Release 草稿，并记录二开提交、上游版本和修改记录。正式发布的版本可在[二开 Releases](https://github.com/starjoe/netstar-dashboard/releases) 下载。

GitHub Actions 每小时检查一次 Dashboard 上游正式版。发现新版时为 `selfhost-traffic` 创建 PR，单元测试和静态构建通过后自动合并。遇到冲突或检查失败，PR 会保留供维护者处理。解决冲突后将草稿标为待审核，再在 **Actions → Sync official releases → Run workflow** 输入 PR 编号重新检查。其他 PR 也可以用同样的方法触发合并前的兼容性检查。[上游同步记录](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-upstream.yml)

`selfhost-traffic` 更新后会构建静态 Dashboard 和 Linux amd64 Docker 镜像。上游自动合并后的镜像在相应的 **Sync official releases** 运行中生成。其他更新会触发 **Build NetStar Dashboard**，也可手动运行。[Dashboard 镜像构建记录](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-build.yml)

在成功运行的 **Artifacts** 中下载并解压归档，再运行 `docker load -i netbird-dashboard-linux-amd64.tar.gz`。镜像标签是覆盖文件使用的 `netbird-dashboard:selfhost-events-i18n-zh-cn-v2`。构建产物保留 30 天。[Server 镜像构建记录](https://github.com/starjoe/netstar-server/actions/workflows/selfhost-build.yml)

翻译目录位于 `src/i18n/`，新增语言的文案按需加载。修改时保留 `{name}` 等占位符，并运行 `npm run test:unit` 验证。[翻译源码](src/i18n/)

本仓库的浏览器测试默认使用临时的公开社区版 Server。具备上游私有测试镜像权限的维护者可配置 `CI_DOCKER_PULL_GITHUB_TOKEN`，并将仓库变量 `NETSTAR_E2E_CLOUD` 设为 `true`，运行云端套件。

### 许可与源码

顶部的 **源码与许可** 打开 `/licenses/index.html`。NetStar 构建包附带控制台源码、第三方条款、修改声明、构建记录和 SHA-256 校验值。请将 `NETSTAR_SERVER_REVISION` 设置为实际部署后端的完整提交号。本地构建可在 `npm run build` 前将 `NETSTAR_SOURCE_ARCHIVE` 和 `NETSTAR_SERVER_SOURCE_ARCHIVE` 分别指向对应的控制台和后端源码包。[修改和许可说明](NETSTAR-NOTICE.md)

控制台及[浏览器密钥生成接口](src/utils/wireguard.ts)采用 [AGPLv3](LICENSE)。浏览器使用 `@noble/curves` 的 X25519。它和 `@noble/hashes` 均采用 MIT 许可。历史构建使用 [NetBird Dashboard v2.101.0 的 GPL-2.0-only 实现](https://github.com/netbirdio/dashboard/blob/v2.101.0/src/utils/wireguard.ts)，请通过[修改说明](NETSTAR-NOTICE.md)和镜像中的 `/licenses` 核对版本。保留版权、许可与注明日期的修改记录。分发二进制时附上对应源码和构建脚本，向所有远程用户显著提供运行版本的免费源码入口。

## 上游 NetBird Dashboard

本项目是 NetBird Management 服务的管理界面。[NetBird 仓库](https://github.com/netbirdio/netbird)、[官方托管版](https://app.netbird.io/)

## 报告问题和提出功能建议

NetBird 上游采用讨论优先的流程。Dashboard 的产品问题和建议可以按下表在 NetBird 上游提交。

| 事项 | 渠道 |
| --- | --- |
| 报告缺陷、回归或意外行为 | [问题分诊](https://github.com/netbirdio/netbird/discussions/new?category=issue-triage) |
| 提出功能建议 | [想法与功能请求](https://github.com/netbirdio/netbird/discussions/new?category=ideas-feature-requests) |
| 咨询安装、配置或自托管 | [问答与支持](https://github.com/netbirdio/netbird/discussions/new?category=q-a-support) |
| 报告安全漏洞 | [安全政策所列的私密渠道](https://github.com/netbirdio/netbird/security/policy) |

上游团队会分诊讨论，并把确认的问题转成相应的 Issue，附上原讨论链接。[Discussions、Issues 和 Pull Requests 的使用流程](https://github.com/netbirdio/netbird/discussions/6075)

## Dashboard 功能

Dashboard 用于管理 NetBird VPN。

- 查看设备状态和移除设备
- 管理用于新设备注册的 Setup Key
- 查看用户
- 配置访问控制

## 界面截图

<img src="./src/assets/screenshots/peers.png" alt="设备列表"/>
<img src="./src/assets/screenshots/add-peer.png" alt="添加设备"/>

## 技术栈

- Next.js
- React
- Tailwind CSS
- [React Flow](https://reactflow.dev/) 用于控制中心
- Auth0
- Nginx
- Docker
- Let's Encrypt

## 使用 Auth0 运行上游镜像

下面是上游用 Auth0 处理用户管理、社交登录和 Management API 令牌的示例。部署事件版时，请参照[覆盖升级官方自托管部署](#覆盖升级官方自托管部署)。

1. 安装 [Docker](https://docs.docker.com/get-docker/)。
2. 注册 [Auth0](https://auth0.com/) 账号。
3. 配置 `AUTH0_DOMAIN`、`AUTH0_CLIENT_ID` 和 `AUTH0_AUDIENCE`。按 [Auth0 React SDK 指南](https://auth0.com/docs/quickstart/spa/react) 操作至 **Configure Allowed Web Origins**。
4. 将 `NETBIRD_MGMT_API_ENDPOINT` 设为 Management 的 HTTP API 地址。Management 在同一主机时，上游示例使用 `http://localhost:33071`。
5. 仅使用 HTTP 时，按下方示例替换变量值后运行官方 Dashboard。

   ```sh
   docker run -d --name netbird-dashboard \
     --rm -p 80:80 -p 443:443 \
     -e AUTH0_DOMAIN='<你的 Auth0 域名>' \
     -e AUTH0_CLIENT_ID='<你的客户端 ID>' \
     -e AUTH0_AUDIENCE='<你的受众>' \
     -e NETBIRD_MGMT_API_ENDPOINT='<你的 Management API 地址>' \
     netbirdio/dashboard:main
   ```

6. 使用 Let's Encrypt 提供 HTTPS 时，加入域名、邮箱和 HTTPS 端口。

   ```sh
   docker run -d --name netbird-dashboard \
     --rm -p 80:80 -p 443:443 \
     -e NGINX_SSL_PORT=443 \
     -e LETSENCRYPT_DOMAIN='<你的公网域名>' \
     -e LETSENCRYPT_EMAIL='<你的邮箱>' \
     -e AUTH0_DOMAIN='<你的 Auth0 域名>' \
     -e AUTH0_CLIENT_ID='<你的客户端 ID>' \
     -e AUTH0_AUDIENCE='<你的受众>' \
     -e NETBIRD_MGMT_API_ENDPOINT='<你的 Management API 地址>' \
     netbirdio/dashboard:main
   ```

## 本地开发

1. 安装 [Node.js](https://nodejs.org/)。
2. 创建或更新 `.local-config.json`，填入需要替换的配置值。
3. 运行 `npm install` 安装依赖。
4. 运行 `npm run dev` 启动开发服务器。

在浏览器打开 [http://localhost:3000](http://localhost:3000)。编辑 `src/` 下的代码后，开发页面会自动更新。

## 从上游 v1 Dashboard 迁移

将老版 `wiretrustee/dashboard:main` 迁移到上游 `netbirdio/dashboard:main` 时，在原 Compose 项目目录操作。

1. 运行 `docker compose stop dashboard` 停止 Dashboard。
2. 将 `docker-compose.yml` 中 Dashboard 的镜像替换为 `netbirdio/dashboard:main`。
3. 运行 `docker compose up -d --force-recreate dashboard` 重建 Dashboard。
