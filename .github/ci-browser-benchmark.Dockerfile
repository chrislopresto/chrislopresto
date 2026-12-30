# Benchmark only: Ubuntu Noble, frozen workspace toolchain and package store,
# Chromium and WebKit installed from the actual lockfile, no application source.
ARG BASE_IMAGE
FROM ${BASE_IMAGE}
ARG MISE_VERSION=2026.12.19
ARG MISE_SHA256=0ac81ba56d0b4fbe8830b1baf795ff40f98cde7ee930433d6b377f94dabad238
ENV DEBIAN_FRONTEND=noninteractive \
    MISE_DATA_DIR=/opt/mise \
    MISE_CACHE_DIR=/opt/mise-cache \
    MISE_CONFIG_DIR=/opt/mise-config \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    HUSKY=0
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl git xz-utils && \
    rm -rf /var/lib/apt/lists/* && \
    curl --fail --silent --show-error --location "https://github.com/jdx/mise/releases/download/v${MISE_VERSION}/mise-v${MISE_VERSION}-linux-x64" -o /usr/local/bin/mise && \
    echo "${MISE_SHA256}  /usr/local/bin/mise" | sha256sum -c - && chmod +x /usr/local/bin/mise
WORKDIR /tmp/image-project
COPY .node-version package.json pnpm-lock.yaml pnpm-workspace.yaml mise.toml ./
COPY apps/website/package.json apps/website/package.json
RUN mise trust && mise install && \
    mise exec -- pnpm fetch --frozen-lockfile --store-dir /opt/pnpm-store && \
    mise exec -- pnpm install --offline --frozen-lockfile --ignore-scripts --store-dir /opt/pnpm-store && \
    mise exec -- pnpm --filter @chrislopresto/website exec playwright install --with-deps chromium webkit && \
    mise exec -- pnpm --filter @chrislopresto/website exec playwright --version && \
    rm -rf /tmp/image-project /var/lib/apt/lists/* /var/cache/apt/archives/* /opt/mise-cache
WORKDIR /workspace
