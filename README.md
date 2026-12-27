# YariZan website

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

## Ownership

YariZan is a product of OAR NOVA TECH, part of OAR NOVA GROUP.

Copyright © 2026 Osameh Irandoust. All rights reserved. See [LICENSE](LICENSE) and [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
