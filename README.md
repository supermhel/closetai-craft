# ClosetAI Craft

Selected, self-contained pieces extracted from [ClosetAI](https://github.com/supermhel) — an AI wardrobe app (Next.js 15, Firebase, Cloudinary). The product itself is closed source; these are the generic, reusable parts, published under Apache-2.0.

Each folder is standalone — copy it into any React/TypeScript project.

## What's inside

| Piece | What it is |
|---|---|
| [`craft-ui/`](craft-ui/) | Premium micro-interaction layer: scroll-reveal with de-blur, magnetic "button-in-button" CTA, double-bezel card tray, film-grain overlay, eyebrow labels. Pure CSS transforms, GPU-safe, `prefers-reduced-motion` aware. |
| [`url-state/`](url-state/) | Versioned, tamper-tolerant URL state codec. Encodes app state into a base64url query param and back. Isomorphic (browser + Node), never throws — malformed links degrade to "start fresh". Ships with its test suite. |
| [`auth-errors/`](auth-errors/) | Firebase Auth error → human message mapper. Handles modern credential-collapsing codes, extracts failed password-policy rules from the raw error, never leaks internals. Ships with its test suite. |

## Write-ups

Concept/design explanations of two more interesting pieces of ClosetAI's architecture — no source code, just the ideas, since these touch the product's actual moat:

- [Building a 3D closet that never stores a coordinate](writeups/virtual-closet-architecture.md) — a zone + declarative-manifest + pure-layout-engine design that lets you reposition or add 3D closet templates without invalidating every user's saved layout.
- [An AI image pipeline that adapts to its own budget](writeups/cloudinary-ai-pipeline.md) — an adaptive service selector that degrades AI tagging quality gracefully as third-party quota runs low, instead of failing outright.

## Design principles

- **Never throw on user input** — bad deep links and unknown error codes degrade gracefully.
- **Pure transform/opacity animation** — no layout thrash, respects reduced motion.
- **Token-driven styling** — every color/shadow/easing is a CSS variable with a sane fallback.

## License

Apache-2.0 — see [LICENSE](LICENSE).
