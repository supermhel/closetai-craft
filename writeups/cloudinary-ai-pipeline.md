# An AI image pipeline that adapts to its own budget

*Concept write-up. This describes the design; the implementation stays in the private ClosetAI product.*

## The problem

Turning a phone photo of a garment into a tagged, background-removed closet item needs several paid AI operations: background removal, fashion-specific object detection, and categorization tagging (via third-party add-ons — AWS/Google/Imagga-style taggers). Each has its own monthly quota and cost. Naive version: fire every add-on on every upload. That burns through the cheapest plan's quota in days and then the feature silently stops working for every user for the rest of the month.

## The idea: an adaptive service selector sitting in front of the AI calls

Instead of hardcoding which AI add-ons to call, a small policy layer decides **at request time**, based on how much quota is left this billing period:

- Track usage per add-on as requests come in.
- Compute a **recommended priority** from remaining headroom (plenty left → use the premium taggers; running low → drop to the cheapest option that still works; nearly exhausted → fall back to the always-on floor).
- Pick the actual services to call for *this* request from that priority — never assume yesterday's answer is still valid.
- Only pass a paid categorization add-on into the API call if there's quota for it; an empty/invalid add-on parameter is worse than skipping it.
- One tagger (a bundled, lower-cost fashion tagger) is treated as the **floor** — it's always available regardless of premium quota state, so tagging never fully stops, it just degrades in quality.

The result: the feature degrades gracefully instead of failing outright. A user at the start of the month gets the best possible tagging; a user near the quota ceiling still gets a background-removed, roughly-categorized item — never a hard error, never a silent overspend.

## Own your write path, verify ownership at every mutation

Every operation that touches an already-uploaded asset (reprocess, re-tag, delete) has to answer one question first: *does this user actually own this asset?* The signing step that authorizes the original upload embeds the owner's ID directly into the asset's own metadata at upload time — so ownership isn't inferred from "well, they knew the ID," it's a property of the asset itself, checked against the caller's authenticated identity before any mutation proceeds. A fallback path (checking whether the asset is referenced in that user's own records) covers assets that predate the metadata field being added, so an ownership model change doesn't strand existing users' data.

Practical effect: even if someone gets hold of another user's asset ID, every mutating endpoint independently re-verifies ownership server-side before doing anything — reprocessing, re-tagging, and deleting all share this single check rather than each inventing their own trust logic.

## Async where it belongs

Background removal and tagging are not instant — they're queued jobs against a third-party API. The endpoint that kicks one off returns immediately with a "processing" status rather than blocking the request thread on a job that might take several seconds; the client polls or listens for the result to land, and the upload flow stays responsive even under add-on latency spikes.

## Why this generalizes

Any feature built on metered third-party AI services hits the same wall eventually: cost caps that don't scale with usage. The generalizable pieces are (1) track usage centrally rather than per-call, (2) decide service tier from *remaining* budget rather than a fixed feature flag, (3) always keep one guaranteed-available fallback so the feature degrades instead of disappearing, and (4) verify ownership as a property of the resource itself, not of whoever happens to be asking.
