# YariZan website

[![ci](https://github.com/oar-nova-group/yarizan-web/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/oar-nova-group/yarizan-web/actions/workflows/ci.yml)

Public website of [YariZan](https://yarizan.oarnova.games): product pages, downloads, customer account and checkout. Nuxt 4, Persian, right-to-left.

The website holds no prices of record, payment logic, licenses or secrets. The private YariZan service decides all of these; `server/api/v2` forwards only the customer routes in `shared/proxy-policy.ts`. `contract/openapi.json` is the customer part of that API.

## Develop

Requires Node 24.

```sh
npm ci --ignore-scripts
npm run typecheck && npm run lint && npm test
npm run build && npm run test:boundary   # customer routes only, no payment simulator
npm run build:storefront
npx playwright install chromium
npm run test:storefront   # runs without any backend
```

`YARIZAN_TEST_PAYMENT_SIMULATOR=yes` adds a local payment simulator to a build for integration tests. Never set it for a release.

Build profiles: `full` (all customer pages), `storefront` (public pages with approved prices) and `brochure` (public pages without prices).

## Branches and releases

`develop` collects work; `main` is what can be released. Both change only through pull requests with a green `ci` run. A release is one merged commit on `main`. The image is built, scanned, signed and deployed by private OAR NOVA infrastructure; nothing here deploys.

## Contributions and security

This is proprietary software, so pull requests from outside are not accepted. Please send problems to [support@oarnova.games](mailto:support@oarnova.games), and vulnerabilities as described in [SECURITY.md](SECURITY.md).

## Ownership

YariZan is a product of OAR NOVA GAMES and OAR NOVA TECH. Part of OAR NOVA GROUP.

یاریزان، محصولی از OAR NOVA GAMES و OAR NOVA TECH، عضوی از گروه اورنگ آفرینان رامش.

Copyright © 2026 Osameh Irandoust. All rights reserved. See [LICENSE](LICENSE) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
