<img src="netstar.png" width="64" alt="">

# NetStar Dashboard

**English** · [简体中文](README.zh-CN.md)

## Self-hosted event edition

NetStar is maintained independently by starjoe and is based on [NetBird Dashboard](https://github.com/netbirdio/dashboard).

This edition manages peers, network resources, access policies, and DNS. The companion Server adds traffic events, HTTPS webhooks for traffic and audit events, and approval for newly registered peers. The independent `netbird-events` service receives, stores, and delivers events. [Companion Server repository](https://github.com/starjoe/netstar-server)

Open the avatar menu and select **Language / 界面语言**. The browser remembers your choice of English, Simplified Chinese, Traditional Chinese, Spanish, French, German, Brazilian Portuguese, Japanese, or Korean.

Translations cover common administration pages, peer approval, and traffic and audit events. Missing translations fall back to English. Peer names, policy names, and raw log values use their original text.

### Use the official Community Server

You can replace only the `dashboard` image in an official Compose project. Reuse its `dashboard.env`, identity provider, and Management endpoints. The language selector and standard management features, including peers, policies, DNS, and audit events, use the existing Community Server.

Traffic events, HTTPS event streaming, and device approval require a backend that supports them. On the Community Server, Dashboard displays a server support notice where setup controls would appear. The companion event edition provides these features, with the event service and webhook destination configured where needed. Official Enterprise deployments use the capabilities enabled on their Server. [Official edition comparison](https://docs.netbird.io/selfhosted/enterprise)

### Upgrade an official self-hosted deployment

The Compose overlay targets a single-organization deployment with `netbird-server` and `dashboard`. The upstream baselines are Dashboard `v2.101.0` and Server `v0.85.0`. Bring older deployments to that baseline through the official upgrade path first. For a newer installation, use extension builds based on matching upstream versions. [Official NetBird upgrade guide](https://docs.netbird.io/selfhosted/maintenance/upgrade)

1. Back up the original Compose files, configuration, and Management data. Reuse the original Compose project, domain, identity provider, `dashboard.env`, and Management volume. [Official NetBird backup guide](https://docs.netbird.io/selfhosted/maintenance/backup)
2. Load the Dashboard image and both Server images. Copy `compose.events.split.yaml` from the Server build's commit into the existing Compose directory. In `.env`, set `NETBIRD_DOMAIN` to the existing hostname and set `NB_SELFHOST_FLOW_SECRET` to the output of `openssl rand -base64 32` for a fresh events setup.
3. From the original Compose directory, validate the overlay and recreate the services.

   ```sh
   docker compose -f docker-compose.yml -f compose.events.split.yaml config --quiet
   docker compose -f docker-compose.yml -f compose.events.split.yaml up -d --pull never netbird-server netbird-events dashboard
   ```

4. Sign in with your existing account and verify peers, policies, and Setup Keys before enabling events or peer approval. The companion guide covers legacy deployments, custom reverse proxies, and rollback. [Full deployment and migration guide in Simplified Chinese](https://github.com/starjoe/netstar-server/blob/selfhost-traffic/SELFHOST.md#从官方自托管覆盖升级)

### Release sync and Docker images

Once a stable upstream version reaches the fork branch, the hourly sync prepares a source release draft with the same tag. The draft pins the fork commit and links to the upstream release and changes. Published versions appear on the [fork releases page](https://github.com/starjoe/netstar-dashboard/releases).

GitHub Actions checks for stable upstream Dashboard releases hourly. A new release opens a pull request against `selfhost-traffic`. The PR merges automatically after unit tests and the static build pass. Conflicts or failed checks leave the PR open for a maintainer. After resolving a conflict, mark the draft ready for review, then open **Actions → Sync official releases → Run workflow** and enter its PR number. The same input runs the required compatibility check for other PRs. [Upstream sync runs](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-upstream.yml)

Updates to `selfhost-traffic` build the static Dashboard and a Linux amd64 Docker image. For automatic upstream merges, find the image in the corresponding **Sync official releases** run. Other updates trigger **Build NetStar Dashboard**, which can also be run manually. [Dashboard image builds](https://github.com/starjoe/netstar-dashboard/actions/workflows/selfhost-build.yml)

Download the archive from **Artifacts** on a successful run, extract it, and run `docker load -i netbird-dashboard-linux-amd64.tar.gz`. The image uses the tag `netbird-dashboard:selfhost-events-i18n-zh-cn-v2` referenced by the Compose overlay. Artifacts are retained for 30 days. [Server image builds](https://github.com/starjoe/netstar-server/actions/workflows/selfhost-build.yml)

The translation catalogs live in `src/i18n/`. Additional catalogs load on demand. Keep placeholders such as `{name}` intact when editing translations, and verify changes with `npm run test:unit`. [Translation source](src/i18n/)

The fork runs its browser tests against a temporary public Community Server. Maintainers with access to the upstream private test images can opt into the cloud suite by setting the repository variable `NETSTAR_E2E_CLOUD` to `true` and configuring `CI_DOCKER_PULL_GITHUB_TOKEN`.

### Licenses and source

The Dashboard’s **Source & licenses** link opens `/licenses/index.html`. Each NetStar build includes the Dashboard source, third-party terms, modification notices, a build record and SHA-256 checksums. Set `NETSTAR_SERVER_REVISION` to the deployed Server’s full commit ID. For local builds, set `NETSTAR_SOURCE_ARCHIVE` and `NETSTAR_SERVER_SOURCE_ARCHIVE` to the corresponding source archives before running `npm run build`. [Notices](NETSTAR-NOTICE.md)

The Dashboard and its [browser key generation wrapper](src/utils/wireguard.ts) use [AGPLv3](LICENSE). The browser uses X25519 from `@noble/curves`. Both `@noble/curves` and `@noble/hashes` are MIT licensed. Older builds included the [GPL-2.0-only generator from NetBird Dashboard v2.101.0](https://github.com/netbirdio/dashboard/blob/v2.101.0/src/utils/wireguard.ts). Check the [change notice](NETSTAR-NOTICE.md) and the image’s `/licenses` directory. Retain notices and dated changes. Provide matching source and build scripts with binaries and offer the source of the running version to all remote users.

## Upstream NetBird Dashboard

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

## Run the upstream image with Auth0

These upstream examples use the official Dashboard image and Auth0 for user management, social login, and Management API tokens. For the event edition, use the [self-hosted upgrade steps](#upgrade-an-official-self-hosted-deployment).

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
     -e AUTH0_DOMAIN='<SET YOUR AUTH DOMAIN>' \
     -e AUTH0_CLIENT_ID='<SET YOUR CLIENT ID>' \
     -e AUTH0_AUDIENCE='<SET YOUR AUDIENCE>' \
     -e NETBIRD_MGMT_API_ENDPOINT='<SET YOUR MANAGEMENT API URL>' \
     netbirdio/dashboard:main
   ```

6. Run docker container with SSL (Let's Encrypt):

   ```shell
   docker run -d --name netbird-dashboard \
     --rm -p 80:80 -p 443:443 \
     -e NGINX_SSL_PORT=443 \
     -e LETSENCRYPT_DOMAIN='<YOUR PUBLIC DOMAIN>' \
     -e LETSENCRYPT_EMAIL='<YOUR EMAIL>' \
     -e AUTH0_DOMAIN='<SET YOUR AUTH DOMAIN>' \
     -e AUTH0_CLIENT_ID='<SET YOUR CLIENT ID>' \
     -e AUTH0_AUDIENCE='<SET YOUR AUDIENCE>' \
     -e NETBIRD_MGMT_API_ENDPOINT='<SET YOUR MANAGEMENT API URL>' \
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

## Migrate from the upstream v1 Dashboard

The new dashboard comes with a new docker image `netbirdio/dashboard:main`.  
To migrate from the old dashboard (v1) `wiretrustee/dashboard:main` to the new one, please follow the steps below.

1. Stop the dashboard container with `docker compose stop dashboard`
2. Replace the docker image name in your `docker-compose.yml` with `netbirdio/dashboard:main`
3. Recreate the dashboard container `docker compose up -d --force-recreate dashboard`
