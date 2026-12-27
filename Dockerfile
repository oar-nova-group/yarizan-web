# YariZan web (Nuxt 4 SSR). Build context: this directory.
#   docker build --build-arg YARIZAN_BUILD_PROFILE=storefront -t yarizan-web .
# Profiles: brochure (maintenance/rollback), storefront (public site with approved prices), full.
# The profile is baked in; at runtime YARIZAN_SITE_MODE must equal it or the server refuses to start.
# Base image: node 24.22.0 Alpine, pinned by multi-arch index digest (reviewed 2026-10-16).
ARG NODE_IMAGE=node:24.22.0-alpine@sha256:44fce696f38ba8c987c4db89954051000bbd05ffd8d8659ba15ed4a8602e937f

FROM ${NODE_IMAGE} AS build
ARG YARIZAN_BUILD_PROFILE
RUN test "$YARIZAN_BUILD_PROFILE" = brochure || test "$YARIZAN_BUILD_PROFILE" = storefront \
  || test "$YARIZAN_BUILD_PROFILE" = full \
  || (echo 'YARIZAN_BUILD_PROFILE must be brochure, storefront or full' >&2; exit 1)
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY . ./
ENV YARIZAN_BUILD_PROFILE=${YARIZAN_BUILD_PROFILE} YARIZAN_OUTPUT_DIR=.output NUXT_TELEMETRY_DISABLED=1
RUN npm run build && find .output -name '*.map' -delete

FROM ${NODE_IMAGE} AS runtime
ARG YARIZAN_BUILD_PROFILE
ARG SOURCE_COMMIT=unknown
LABEL org.opencontainers.image.title="yarizan-web" \
  org.opencontainers.image.source="https://github.com/oar-nova-group/yarizan-web" \
  org.opencontainers.image.revision="${SOURCE_COMMIT}" \
  games.oarnova.yarizan.build-profile="${YARIZAN_BUILD_PROFILE}"
# Security maintenance (CVE-2026-85091): the reviewed base digest still ships zlib 1.3.2-r0 and
# busybox and OpenSSL versions with HIGH advisories (CVE-2026-124747, CVE-2026-140044, CVE-2026-38754,
# CVE-2026-107494, CVE-2026-124709).
# Install the currently available fixed Alpine packages explicitly and fail
# the build unless exactly zlib-1.4-r0 is installed; a later revision must be reviewed again.
RUN apk add --no-cache --upgrade 'zlib=1.4-r0' 'musl-utils>=1.2.6-r3' \
  'busybox>=1.37.0-r35' 'busybox-binsh>=1.37.0-r35' 'ssl_client>=1.37.0-r35' \
  'libcrypto3>=3.5.10-r0' 'libssl3>=3.5.10-r0' \
  && [ "$(apk list --installed zlib | cut -d' ' -f1)" = zlib-1.4-r0 ]
# Runtime needs only node: remove package managers so no install tooling ships in the image.
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn-v* \
  /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg
WORKDIR /app
# Root-owned, read-only application files; the process runs as uid/gid 1000 and writes nothing.
COPY --from=build --chown=0:0 /app/.output ./.output
# Nitro graceful shutdown must finish inside the infrastructure's 20 s stop grace period.
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3200 NITRO_SHUTDOWN_TIMEOUT=15000
USER 1000:1000
EXPOSE 3200
STOPSIGNAL SIGTERM
CMD ["node", ".output/server/index.mjs"]
