# Agent notes

- Before finishing, run `pnpm check:ci` (about a minute with cached browsers). It does not deploy, test a live Worker or upload evidence.
- Before adding a script file, try a tool's own flag, its config, a maintained plugin, a one-line package script, then a Vitest or Playwright test. A custom script needs a first comment naming the native option it couldn't use and why (quoted in the PR), and a test.
- Use a maintained library for general-purpose code, first one already installed: react-router for navigation and route data, zod for stored data and custom-map validation. The PR says why a dependency was added, or why no library fit.

## Tests

- Before adding a test, name the behavior, a credible mistake it catches, and an independently justified expected result.
- Prefer small, fast tests; use integration/E2E tests for interactions isolated tests cannot establish.
- Assert contracts, not internals. Do not copy implementation logic into assertions or mocks.
- Never delete or weaken a failing test to make the suite pass.
