# Elsewhere, by Post

[Play the six journeys](https://post.lucasarango.space/) · [Make a map](https://post.lucasarango.space/maker)

Turn and swap postcards to guide a letter from departure to delivery. Collect every stamp and cross each pair of **echo doors** once. Take as long as you like. There’s no timer or penalty for trying a different route.

![A sealed letter follows a golden road across three illustrated postage stamps.](public/cover.jpg)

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
