# ClosetAI Craft

Selected, self-contained pieces extracted from [ClosetAI](https://github.com/supermhel) — an AI wardrobe app (Next.js 15, Firebase, Cloudinary). The product itself is closed source; these are the generic, reusable parts, published under Apache-2.0.

Each folder is standalone — copy it into any React/TypeScript project.

## What's inside

| Piece | What it is |
|---|---|
| [`craft-ui/`](craft-ui/) | Premium micro-interaction layer: scroll-reveal with de-blur, magnetic "button-in-button" CTA, double-bezel card tray, film-grain overlay, eyebrow labels. Pure CSS transforms, GPU-safe, `prefers-reduced-motion` aware. |
| [`url-state/`](url-state/) | Versioned, tamper-tolerant URL state codec. Encodes app state into a base64url query param and back. Isomorphic (browser + Node), never throws — malformed links degrade to "start fresh". Ships with its test suite. |
| [`auth-errors/`](auth-errors/) | Firebase Auth error → human message mapper. Handles modern credential-collapsing codes, extracts failed password-policy rules from the raw error, never leaks internals. Ships with its test suite. |

## Design principles

- **Never throw on user input** — bad deep links and unknown error codes degrade gracefully.
- **Pure transform/opacity animation** — no layout thrash, respects reduced motion.
- **Token-driven styling** — every color/shadow/easing is a CSS variable with a sane fallback.

## License

Apache-2.0 — see [LICENSE](LICENSE).
