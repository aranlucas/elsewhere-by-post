# Elsewhere, by Post

A tiny impossible postcard map. Turn a place, swap the world, deliver a little wonder.

**Play it:** https://elsewhere-by-post.aranlucas.workers.dev

Turn and swap illustrated postcards to build a route from departure to delivery that collects every stamp and crosses each pair of **echo doors** once. There is no clock or failure penalty. Make your own map at `/maker`.

## Run locally

Use the Node.js version in `.node-version` and the pnpm version pinned in `package.json`.

```sh
pnpm install
pnpm dev                       # through Portless; `pnpm exec vite` for a direct server
pnpm build && pnpm preview     # production build in the Workers runtime
pnpm check                     # formatting, lint, types, unit tests and build
pnpm check:ci                  # adds a deploy dry run, Chromium installs, Playwright and journeys
```

Keep port 4187 free for Playwright. On a fresh Linux machine, run `pnpm exec playwright install-deps chromium` once.

## Saves

Progress and maps stay in this browser's storage; there are no accounts, analytics or network APIs. Clearing site storage removes them, so export a custom map as JSON first if you want to keep it. A custom journey URL does not share its map. After the first visit is cached, the game and mapmaker work offline.

## Deployment

```sh
pnpm run deploy   # not `pnpm deploy`, which is a pnpm built-in
```

For Cloudflare Workers Builds, use `pnpm run build`, then `pnpm exec cf deploy --prebuilt --mode production` (plain `cf deploy` would build again) and `pnpm exec cf previews deploy` for pull requests.
