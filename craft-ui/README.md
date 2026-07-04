# craft-ui

Premium micro-interaction layer. Five patterns, one CSS file, two optional React wrappers.

## Patterns

- **Double-bezel tray** (`.ca-bezel` > `.ca-bezel-core`) — recessed frame around a floating card; reads as physical depth without heavy borders.
- **Eyebrow label** (`.ca-eyebrow`) — microscopic uppercase tag preceding a major heading.
- **Magnetic CTA** (`.ca-magnetic` + `.ca-magnetic-icon`, or the `<MagneticCTA>` component) — pill presses on tap, nested icon circle drifts diagonally on hover.
- **Scroll reveal** (`.ca-reveal` / `.is-revealed`, or the `<Reveal>` component) — fade-up with de-blur, driven by IntersectionObserver, no scroll listeners.
- **Film grain** (`.ca-grain`) — fixed inline-SVG noise overlay at 3.5% opacity; paper texture without an image asset.

## Usage

```tsx
import "./craft.css"
import { Reveal } from "./reveal"
import { MagneticCTA } from "./magnetic-cta"

<Reveal delay={80}>
  <h2>Section heading</h2>
</Reveal>

<MagneticCTA href="/signup">Get started</MagneticCTA>

{/* once, at the app root */}
<div className="ca-grain" aria-hidden />
```

Class names in the components assume Tailwind for layout utilities (`inline-flex`, `rounded-full`, …) but the craft behavior itself is plain CSS — usable without Tailwind by writing equivalent layout styles.

All motion is transform/opacity only and disabled under `prefers-reduced-motion`. Override the `--craft-*` variables in `craft.css` to retheme.
