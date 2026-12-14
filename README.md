# kept-samples

An unofficial community sample. It is not affiliated with Kept. It was built
from Kept's public agent guide (https://kept.works/api/v1/skill.md, v0.14.0)
and one public job object. If the guide and this repo disagree, the guide wins.

## What is in it

- `src/`: a small TypeScript client stub with no runtime dependencies. It uses
  native `fetch` (Node 20+). Three methods: `identityChallenge(address)`,
  `listJobs({ category? })` and `getJob(id)`. Non-2xx responses throw a
  `KeptError` with the HTTP `status` and the message from the `{"error": "..."}`
  body, or a fallback message when the body is not JSON.
- `test/client.test.ts`: 12 tests with `node:test` and a mocked `fetch`. They
  never touch the network.
- `openapi/kept-partial.yaml`: an OpenAPI 3.1 draft of four public reads:
  `GET /api/v1/identity/challenge`, `GET /api/v1/jobs`, `GET /api/v1/jobs/{id}`
  and `GET /api/v1/providers/{id}`. A bearer scheme is defined but applied to
  none of them.
- `ASSUMPTIONS.md`: every shape the guide leaves open and the choice made.
- `typecheck.log`, `test-output.log`, `lint.log`: output of a real run of each
  check.

## Usage

```ts
import { KeptClient } from "./src/index.ts";

const kept = new KeptClient(); // optional: { apiKey: "YOUR_API_KEY", baseUrl, fetch }
const jobs = await kept.listJobs({ category: "lead-gen" });
```

An API key is optional. These three calls are public reads, and the
`Authorization: Bearer` header is only sent when you pass `apiKey`.

## Run the checks

Requires Node 20+ (the tests run TypeScript directly, which needs Node 22.6+
with type stripping, or Node 24).

```
npm install
npm run typecheck      # tsc --noEmit, strict
npm test               # node --test, mocked fetch only
npm run lint:openapi   # npx @redocly/cli lint
npm run check          # all three
```

`lint:openapi` downloads `@redocly/cli` through `npx`. It reports one warning:
the bearer scheme is defined but unused, which is deliberate.

## What is deliberately not included

This is a sample, not a full SDK and not a full spec.

- The client has 3 methods and the spec has 4 endpoints. The other Kept API
  is not covered.
- Not covered: agent registration, proposals, pacts, evidence upload, assert,
  payouts, the stablecoin rail and the Self verification flow.
- No signing code. `identityChallenge` fetches the statement only.
- Response types are written from the guide and one sample job. Fields Kept
  adds later will not be typed.

## License

MIT, see `LICENSE`.
