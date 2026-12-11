# NetBird Dashboard

## 自托管事件版

在右上角头像菜单中选择 **Language / 界面语言**。可选 English、简体中文、繁體中文、Español、Français、Deutsch、Português (Brasil)、日本語和 한국어。浏览器会记住选择。

常用管理页面、设备审批、流量事件和审计事件使用本地翻译。缺失的译文沿用英文。设备名、策略名和日志原始值按原样显示。

Dashboard 管理设备、网络资源、访问控制和 DNS，并通过配套 Server 使用流量事件、事件推送和设备审批。`netbird-events` 负责接收、存储和推送事件。[配套 Server 仓库](https://github.com/starjoe/netbird-server)

### 接入现有官方自托管

对于使用 `netbird-server` 和 `dashboard` 的官方合并式部署，保留原 `dashboard.env`、登录提供方、域名和 Management 数据卷。导入 Dashboard 和 Server 的镜像包后，在原 Compose 项目内叠加 `compose.events.split.yaml`。该文件会覆盖 `dashboard` 和 `netbird-server` 的镜像，并添加 `netbird-events`。

当前上游基线是 Dashboard `v2.101.0` 和 Server `v0.85.0`。切换完成后用原账号登录，在头像菜单选择界面语言。完整的版本检查、备份、Compose 命令、自有反向代理配置和回滚步骤见 [从官方自托管覆盖升级](https://github.com/starjoe/netbird-server/blob/selfhost-traffic/SELFHOST.md#从官方自托管覆盖升级)。

### 更新与维护

GitHub Actions 每小时检查一次 Dashboard 官方正式版。发现新版本会创建指向 `selfhost-traffic` 的升级 PR。单元测试和静态构建通过后自动合并。遇到冲突或测试失败，PR 会保留供维护者处理。解决冲突后先将草稿标为待审核。然后在 **Actions → Sync official releases → Run workflow** 输入该 PR 编号重新检查。普通 PR 也可以在这里触发合并前的检查。

[查看上游同步记录](https://github.com/starjoe/netbird-dashboard/actions/workflows/selfhost-upstream.yml)

`selfhost-traffic` 更新后会编译静态页面并构建 Linux amd64 Docker 镜像。上游自动合并的镜像在对应的 **Sync official releases** 运行中生成。其他主分支更新会触发 **Build Dashboard Docker image**，也可以手动运行该工作流。

打开成功运行的 **Artifacts**，下载并解压构建产物，再运行 `docker load -i netbird-dashboard-linux-amd64.tar.gz`。镜像标签为 `netbird-dashboard:selfhost-events-i18n-zh-cn-v2`，与配套部署文件一致。构建产物保留 30 天。[查看 Dashboard 打包记录](https://github.com/starjoe/netbird-dashboard/actions/workflows/selfhost-build.yml)

翻译字典位于 [`src/i18n/`](src/i18n/)，新增语言的文案会按需加载。修改字典时保留 `{name}` 等字段，并用 `npm run test:unit` 验证。

This project is the UI for NetBird's Management service.

**Hosted version:** https://app.netbird.io/

See [NetBird repo](https://github.com/netbirdio/netbird)

## Reporting bugs and requesting features

NetBird uses a discussion-first workflow across all its repositories. Bug reports and
feature requests for the dashboard start in
[netbird Discussions](https://github.com/netbirdio/netbird/discussions), not as issues here.

| What you want to do | Where to go |
| --- | --- |
| Report a bug, regression, or unexpected behavior | [Issue Triage](https://github.com/netbirdio/netbird/discussions/new?category=issue-triage) |
| Request a feature or share an idea | [Ideas & Feature Requests](https://github.com/netbirdio/netbird/discussions/new?category=ideas-feature-requests) |
| Ask about setup, configuration, or self-hosting | [Q&A / Support](https://github.com/netbirdio/netbird/discussions/new?category=q-a-support) |
| Report a security vulnerability | [Security policy](https://github.com/netbirdio/netbird/security/policy), never a public thread |

Our team triages each discussion. Validated reports become issues in this repository,
linked back to the discussion. See
[How to use Discussions, Issues, and Pull Requests](https://github.com/netbirdio/netbird/discussions/6075)
for the full workflow.

## Why?

The purpose of this project is simple - make it easy to manage VPN built with [NetBird](https://github.com/netbirdio/netbird).
The dashboard makes it possible to:

- track the status of your peers
- remove peers
- manage Setup Keys (to authenticate new peers)
- list users
- define access controls

## Some Screenshots

<img src="./src/assets/screenshots/peers.png" alt="peers"/>
<img src="./src/assets/screenshots/add-peer.png" alt="add-peer"/>

## Technologies Used

- NextJS
- ReactJS
- Tailwind CSS
- [React Flow](https://reactflow.dev/) for the Control Center
- Auth0
- Nginx
- Docker
- Let's Encrypt

## How to run

Disclaimer. We believe that proper user management system is not a trivial task and requires quite some effort to make it right. Therefore we decided to
use Auth0 service that covers all our needs (user management, social login, JWT for the management API).
Auth0 so far is the only 3rd party dependency that can't be really self-hosted.

1. Install [Docker](https://docs.docker.com/get-docker/)
2. Register [Auth0](https://auth0.com/) account
3. Running NetBird UI Dashboard requires the following Auth0 environmental variables to be set (see docker command below):

   `AUTH0_DOMAIN` `AUTH0_CLIENT_ID` `AUTH0_AUDIENCE`

   To obtain these, please use [Auth0 React SDK Guide](https://auth0.com/docs/quickstart/spa/react) up until "Configure Allowed Web Origins"

4. NetBird UI Dashboard uses NetBird's Management Service HTTP API, so setting `NETBIRD_MGMT_API_ENDPOINT` is required. Most likely it will be `http://localhost:33071` if you are hosting Management API on the same server.
5. Run docker container without SSL (Let's Encrypt):

   ```shell
   docker run -d --name netbird-dashboard \
     --rm -p 80:80 -p 443:443 \
     -e AUTH0_DOMAIN=<SET YOUR AUTH DOMAIN> \
     -e AUTH0_CLIENT_ID=<SET YOUR CLIENT ID> \
     -e AUTH0_AUDIENCE=<SET YOUR AUDIENCE> \
     -e NETBIRD_MGMT_API_ENDPOINT=<SET YOUR MANAGEMENT API URL> \
     netbirdio/dashboard:main
   ```

6. Run docker container with SSL (Let's Encrypt):

   ```shell
   docker run -d --name netbird-dashboard \
     --rm -p 80:80 -p 443:443 \
     -e NGINX_SSL_PORT=443 \
     -e LETSENCRYPT_DOMAIN=<YOUR PUBLIC DOMAIN> \
     -e LETSENCRYPT_EMAIL=<YOUR EMAIL> \
     -e AUTH0_DOMAIN=<SET YOUR AUTH DOMAIN> \
     -e AUTH0_CLIENT_ID=<SET YOUR CLEITN ID> \
     -e AUTH0_AUDIENCE=<SET YOUR AUDIENCE> \
     -e NETBIRD_MGMT_API_ENDPOINT=<SET YOUR MANAGEMENT API URL> \
     netbirdio/dashboard:main
   ```

## How to run local development

1. Install [Node](https://nodejs.org/)
2. Create and update the `.local-config.json` file. This file should contain values to be replaced from `config.json`
3. Run `npm install` to install dependencies
4. Run `npm run dev` to start the development server

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing by modifying the code inside `src/..`  
The page auto-updates as you edit the file.

## How to migrate from old dashboard (v1)

The new dashboard comes with a new docker image `netbirdio/dashboard:main`.  
To migrate from the old dashboard (v1) `wiretrustee/dashboard:main` to the new one, please follow the steps below.

1. Stop the dashboard container `docker compose down dashboard`
2. Replace the docker image name in your `docker-compose.yml` with `netbirdio/dashboard:main`
3. Recreate the dashboard container `docker compose up -d --force-recreate dashboard`
