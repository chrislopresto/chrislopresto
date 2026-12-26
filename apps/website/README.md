# Chris LoPresto website

## Local development

Install [mise](https://mise.jdx.dev/getting-started.html) (`brew bundle` on macOS),
then run from the repository root:

```sh
mise trust
mise install
mise run setup
cd apps/website
mise trust
mise run dev
```

The root mise config manages Node and pnpm. Node comes from `.node-version`; pnpm comes
from the root `package.json` `packageManager` field, including when Dependabot
updates it. The website's `apps/website/mise.toml` inherits those tools and pins Tilt.

From `apps/website`, `mise run dev` starts the existing Tiltfile with the website, Storybook,
and test watcher. For an additional session with offset ports:

```sh
mise run dev -- -- --session 1
```

Use `mise tasks ls` to see the available tasks. From the repository root,
`mise run check` runs formatting,
lint, type checking, and tests. Tasks delegate to `package.json` scripts; those
scripts remain the place to define build and application commands. Root tasks
operate across the workspace; website tasks (`dev`, `dev:down`, and `storybook`)
live in the website config and run from that directory.

To use `node`, `pnpm`, and `tilt` directly, activate mise in your shell (for zsh,
add `eval "$(mise activate zsh)"` to `~/.zshrc`). Without shell activation, use
`mise exec -- pnpm ...` or `mise exec -- tilt ...`. Tilt inherits the mise tool
environment when started through `mise run dev`.

## Codex Cloud

Use the repository root as the working directory. The committed installer pins mise itself and uses the same tool definitions as local development and CI. Configure the setup script as:

```sh
./bin/mise run setup
./bin/mise run browsers:install
```

Use `./bin/mise run ci` for validation, `./bin/mise run website:dev` for the site on port 5173, and `./bin/mise run website:storybook` for Storybook on port 6006. Tilt is optional in a cloud environment. If the browser's Linux system libraries are missing, use `./bin/mise exec -- pnpm --filter @chrislopresto/website exec playwright install --with-deps chromium`.

## Deployment: Cloudflare Workers

The native Worker serves React Router's SSR entry point and the built static assets. Start by deploying alongside the existing Pages project; do not remove the Pages custom domain or change DNS until the Worker preview has been validated. Keep the Pages Functions entry point during the transition.

Create/connect a Worker named `chrislopresto-website` to this GitHub repository in Workers & Pages. Use these Workers Builds settings:

| Setting           | Value                                            |
| ----------------- | ------------------------------------------------ |
| Root directory    | `apps/website`                                   |
| Production branch | `main`                                           |
| Build command     | `../../bin/mise -C ../.. run cloudflare:build`   |
| Deploy command    | `../../bin/mise -C ../.. run cloudflare:deploy`  |
| Preview command   | `../../bin/mise -C ../.. run cloudflare:preview` |
| Preview builds    | Enabled                                          |
| Build variable    | `SKIP_DEPENDENCY_INSTALL=1`                      |

In the Worker's Builds settings, switch to **Worker Previews** (not legacy version previews). In Domains, enable Preview URLs. Both Production and Previews Base should use the mise build command and `SKIP_DEPENDENCY_INSTALL=1`.

The build command installs dependencies via mise and includes Storybook. The deploy/preview commands use the locally pinned Wrangler, not an unpinned global installation. Include changes to `apps/website/**`, `libs/**`, `bin/mise`, `mise.toml`, `.node-version`, `package.json`, `pnpm-lock.yaml`, and `pnpm-workspace.yaml` in build watch paths (or leave all paths enabled). Keep production bindings and secrets in Cloudflare, not in GitHub.

From the repository root, validate the production bundle locally without deploying:

```sh
mise run cloudflare:build
mise run cloudflare:check
mise run cloudflare:smoke
```

Before moving the custom domain, verify the Worker URL and PR preview: `/`, `/music`, `/thoughts`, `/good-things`, `/storybook/`, hashed assets, data requests, and a missing route (404). Preserve the music page's standalone design. Once the Worker is confirmed healthy, follow [Cloudflare's migration guide](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/) to switch the existing custom domain, keeping the Pages project available for rollback. Only then remove Pages-specific files in a follow-up.
