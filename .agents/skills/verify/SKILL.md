---
name: verify
description: Verify Elsewhere, by Post by playing the production build in a headless browser. Turn and swap postcards, send the courier, make a map, reload and play offline. Use before shipping a change to the board, courier, mapmaker, saves or service worker; skip for docs-only or test-only changes.
---

# Verify Elsewhere, by Post

`pnpm check:ci` covers the suites. This plays the built game. No secrets are needed.

Run everything from the repository root in one zsh or bash shell.

## Launch

The production build runs through portless with a private proxy and a scratch home folder. The dev server has no service worker. Two runs can share a machine from two checkouts.

```sh
EVIDENCE=${VERIFY_EVIDENCE:-$(mktemp -d)}; RUN=$(mktemp -d); NAME=verify.elsewhere-by-post; STORE=$(pnpm store path); APP=; CHECKED=
export PORTLESS_STATE_DIR=$RUN/portless PORTLESS_HTTPS=0 PORTLESS_SYNC_HOSTS=0 CLOUDFLARE_DEV_REGISTRY_PATH=$RUN/registry
portless() { HOME=$RUN/home node_modules/.bin/portless "$@"; }
app() { export HOME=$RUN/home; exec node_modules/.bin/portless run --no-worktree --name $NAME node_modules/.bin/vite preview; }
family() { local p; for p in "$@"; do echo "$p"; family $(pgrep -P "$p"); done; }
alive() { ps -o pid=,lstart= -p "$(paste -sd, - < "$1")"; }
launch() {
  mkdir -p "$EVIDENCE" "$RUN/home" && HUSKY=0 HOME=$RUN/home pnpm install --frozen-lockfile --store-dir "$STORE" < /dev/null &&
    HOME=$RUN/home pnpm build && HOME=$RUN/home npm install --silent --prefix "$RUN/cli" @playwright/cli@0.1.27 || return 1
  export PORTLESS_PORT=$(node -e 'const s=require("net").createServer().listen(0,"127.0.0.1",()=>{console.log(s.address().port);s.close()})')
  app > "$EVIDENCE/app.log" 2>&1 < /dev/null & APP=$!
  URL=$(portless get $NAME --no-worktree)
  curl -sf -o /dev/null -w '%{http_code}' --retry 40 --retry-delay 1 --retry-all-errors "$URL/"; local ok=$?
  [ -s "$RUN/portless/proxy.pid" ] || { echo "the proxy port was taken"; ok=1; }
  family $APP $(cat "$RUN/portless/proxy.pid") > "$RUN/pids"; alive "$RUN/pids" > "$RUN/started"
  return $ok
}
launch; echo " launch $?"
```

`200 launch 0` means the app answers. If not, read `$EVIDENCE/app.log` and go to Clean up.

## Doctor

```sh
doctor() {
  CHECKED=
  local built=.cloudflare/output/v1/workers/default/assets/index.html
  local port=$(portless list --json | jq -r --arg route "$NAME.localhost $APP" '.routes[] | select("\(.hostname) \(.pid)" == $route).port')
  portless doctor > "$EVIDENCE/portless.txt" || { echo "FAILED: the proxy is not ours"; return 1; }
  [ -n "$port" ] || { echo "FAILED: the route is not ours"; return 1; }
  grep -qx "$(lsof -nP -t -iTCP@127.0.0.1:$port -sTCP:LISTEN)" "$RUN/pids" || { echo "FAILED: the server is not ours"; return 1; }
  [ -f $built ] && [ -z "$(find src public index.html package.json pnpm-lock.yaml tsconfig.json vite.config.ts cloudflare.config.ts -newer $built 2>&1)" ] || { echo "FAILED: the build is older than the source, or a source file is missing"; return 1; }
  curl -sf "$URL/" | cmp -s - $built || { echo "FAILED: the page is not this checkout's build"; return 1; }
  CHECKED=$PWD; echo "doctor passed"
}
doctor
```

Only `doctor passed` lets the helpers run. Run it again after any edit.

## Helpers

```sh
cli() { (cd "$EVIDENCE" && HOME=$RUN/home "$RUN/cli/node_modules/.bin/playwright-cli" -s="${RUN##*/}" "$@"); }
ready() { [ -n "$CHECKED" ] || { echo "FAILED: run Doctor first" >&2; return 1; }; }
pw() { ready && cli "$@"; }
quiet() { local out; out=$(pw --raw "$@") || { echo "FAILED: $*"; echo "$out"; return 1; }; }
tap() { quiet click "getByRole('button', { name: '$1' })"; }
look() { pw --raw eval '() => [location.pathname, document.querySelector("#moves")?.textContent, document.querySelector("output")?.textContent, document.querySelectorAll(".journey.complete").length + " delivered", [...document.querySelectorAll(".tile")].map(t => t.dataset.id).join(",")].join(" | ")'; }
arrive() { quiet run-code 'async page => { await page.getByText("Delivered. Beautifully improbable.").first().waitFor({ timeout: 20000 }) }' && look; }
fresh() { quiet goto "$URL/"; quiet localstorage-clear; quiet goto "$URL/journeys/${1:-1}"; look; }
quiet open "$URL/"; look
```

`look` prints the path, the moves, the message, the delivered journeys and the order of the cards. It must start with `/journeys/1 | 0 moves | Ready when you are.` `fresh 2` opens journey 2 with nothing saved. Any `FAILED:` line is a finding.

## Drive

[features/README.md](features/README.md) lists each feature. Run the files your change touches, or all three for a change to shared code or the build.

## Evidence

Everything goes in `$EVIDENCE`, outside the repository. Open every screenshot: roads must line up with the card edges. Pair each action with its `look` line, and check saves and exported files as well as the screen.

## Clean up

Works after a crash too: it stops only processes that this launch recorded.

```sh
cli close
[ -n "$APP" ] && { kill $APP; wait $APP; } 2> /dev/null
[ -s "$RUN/portless/proxy.pid" ] && portless proxy stop   # without that file it would stop any proxy on the port
left() { [ -f "$RUN/started" ] && alive "$RUN/pids" | grep -Fxf "$RUN/started" | awk '{ print $1 }'; }
for p in $(left); do kill "$p"; done
for i in $(seq 20); do [ -z "$(left)" ] && break; sleep 0.5; done
[ -z "$(left)" ] && [ -z "$(pgrep -f "$RUN")" ] && rm -rf "${RUN:?}" && echo "all stopped"
ls "$EVIDENCE"; echo "evidence: $EVIDENCE"; git status --short
```

Expect `all stopped`, after `Proxy stopped.` if the app had started. Keep `$EVIDENCE`. The checkout must show only your own changes.

## Report

Give each step you ran, the `look` line that proves it, console errors and the evidence path. Say what was not covered: the deployed site, sound, real phones and browsers other than Chrome.
