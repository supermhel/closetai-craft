# Building a 3D closet that never stores a coordinate

*Concept write-up. This describes the design; the implementation stays in the private ClosetAI product.*

## The problem

A 3D wardrobe configurator lets a user drag clothing into a hanging rail, a shelf, a shoe rack. Naive version: save each item's `(x, y, z)` position to the database. It works — until you touch the 3D model. Move a shelf 2cm to fix a clipping bug, and every saved layout now floats items in mid-air or buries them in a wall. Add a new closet template and its coordinate space is incompatible with the save format the old ones use.

## The idea: persist the *decision*, not the *geometry*

Split the system into three independent artifacts:

```
GLB model (appearance) ─┐
thumbnail (gallery 2D)  ─┼─▶ manifest (zones + metadata) ─▶ layout engine ─▶ 3D transforms
                         ┘        (reads ONLY the manifest, never the GLB)
```

- **The manifest** is a declarative JSON file per closet template: which zones exist (hanging rail, shelf, shoe rack, drawer), where each sits in the model's local coordinate space, and its capacity.
- **What gets saved to the database is just**: *item X is in zone "hanging_left", position 3 of 8*. No coordinates at all.
- **The layout engine** is a pure function: `computeLayout(zones, assignments, items) → transforms`. Given the same zones and the same assignments, it deterministically produces the same 3D transforms every time — arrival order, spacing, and orientation are all computed, not stored.

The payoff: reposition a zone in the manifest, and every user's *already-saved* layout picks up the fix automatically on next load, because nothing about the old geometry was ever persisted. Add a closet template by dropping in a `.glb` + a manifest JSON — no engine code changes required.

## Guarding the format: a compiler, not just types

A hand-written manifest is easy to get subtly wrong: a zone whose bounding box pokes through the closet door, a capacity that's physically impossible, a zone type nothing in the layout engine knows how to lay out. Rather than catch these at runtime (with a user watching a coat clip through a wall), a **compiler step** validates every manifest at test time:

1. Referenced 3D model exists and is well-formed.
2. Every zone has complete geometry (origin, size, capacity).
3. Dimensions are coherent — positive, inside the closet's overall envelope, not poking past the door plane, nothing below the floor.
4. Zone type is one the layout engine's strategy registry actually implements.
5. Declared capacity is physically plausible given the zone's volume.
6. A thumbnail is declared for the gallery.

This turns "did I configure the new closet correctly?" into a test suite result instead of a support ticket.

## Extensible by registration, not by editing

The layout engine doesn't hardcode "hanging rail logic, shelf logic, shoe logic" in one giant switch statement. Each zone type registers a strategy function — `(zone, items) → transforms` — into a registry the engine consults by zone type. Adding a new kind of storage (say, a jewelry tray) means writing one new strategy and registering it; the engine, the manifest format, and every existing closet are untouched.

## Slot transactions, not free placement

Rather than letting a user drop an item at any arbitrary 3D point (which is exactly the "raw coordinate" problem this design escapes), placement is an explicit transaction: the item's category determines which zone *types* it's eligible for, the eligible zones highlight in the scene, the user picks one (by click or keyboard), and the commit is one atomic write of `{ zoneId }`. This makes undo/redo trivial too — each transaction is a small, reversible op on a stack, rather than a diff against arbitrary float coordinates.

## Why this generalizes

The pattern isn't specific to closets: any 3D or spatial configurator with (a) reusable "slots" of known types and (b) a large number of interchangeable placed objects benefits from separating **where the slots are** (versionable, per-template data) from **what's in each slot** (durable, tiny, and reflowable) from **how to render it** (a pure, deterministic function of the first two). It buys forward-compatibility for free: change the geometry, and every past save is still valid — because it never encoded geometry in the first place.
