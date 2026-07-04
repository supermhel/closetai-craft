# url-state

Versioned, tamper-tolerant URL state codec. Turn app state into a shareable `?state=...` query param and restore it on load.

**Why not just `btoa(JSON.stringify(...))`?**

- **Never throws.** Users paste truncated links, crawlers mangle them, people tamper. Every failure mode — bad charset, bad base64, bad JSON, wrong shape, wrong version — parses to `null`, so the app starts fresh instead of crashing.
- **Versioned envelope.** Bump `version` when your state shape changes; stale links degrade gracefully instead of hydrating garbage.
- **Validated.** You supply a type guard; nothing reaches your app un-checked.
- **URL-safe base64url** (no `+`, `/`, `=`) — no percent-encoding surprises.
- **Isomorphic.** Browser `btoa/atob` or Node `Buffer`, with correct UTF-8 handling for non-ASCII state.

```ts
import { createUrlStateCodec } from "./urlState"

const codec = createUrlStateCodec<{ theme: string }>({
  version: 1,
  validate: (v): v is { theme: string } =>
    typeof v === "object" && v !== null && typeof (v as { theme?: unknown }).theme === "string",
})

// share
const link = `/app?state=${codec.serialize({ theme: "dusk" })}`

// restore
const restored = codec.parse(new URLSearchParams(location.search).get("state"))
```

Run tests: `npx vitest run url-state`
