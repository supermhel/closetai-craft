// ============================================================================
// Versioned URL state codec.
//
// Encodes the restorable part of an app session into a URL-safe,
// base64url-encoded query param, and decodes it back. Build shareable
// ?state=... deep links and restore them on page load.
//
// Isomorphic: runs in the browser (btoa/atob) and in Node/Vitest (Buffer).
// Never throws — malformed, tampered, or version-mismatched input always
// resolves to `null`, so a bad link degrades to "start fresh" instead of
// crashing the page.
// ============================================================================

export interface UrlStateCodec<T> {
  /** Encode a state object into a URL-safe base64url string. */
  serialize(state: T): string
  /** Decode a string produced by `serialize`. Returns `null` on any bad input. */
  parse(encoded: string | null | undefined): T | null
}

export interface CodecOptions<T> {
  /** Bump when the state shape changes — old links then parse to `null`. */
  version: number
  /** Type guard for the decoded payload. Runs after JSON.parse. */
  validate(value: unknown): value is T
}

// ── base64url helpers (isomorphic) ─────────────────────────────────────────

function toBase64Url(input: string): string {
  let base64: string
  if (typeof globalThis.btoa === "function") {
    // btoa operates on a "binary string" (one UTF-16 code unit per byte), so
    // UTF-8-encode first via encodeURIComponent/unescape to support non-ASCII.
    base64 = globalThis.btoa(unescape(encodeURIComponent(input)))
  } else {
    base64 = Buffer.from(input, "utf-8").toString("base64")
  }
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function fromBase64Url(input: string): string | null {
  if (!input) return null
  // Strict charset check — anything outside base64url is not our payload.
  if (!/^[A-Za-z0-9_-]+$/.test(input)) return null

  const padded = input.replace(/-/g, "+").replace(/_/g, "/")
  const padding = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4))
  const base64 = padded + padding

  try {
    if (typeof globalThis.atob === "function") {
      return decodeURIComponent(escape(globalThis.atob(base64)))
    }
    return Buffer.from(base64, "base64").toString("utf-8")
  } catch {
    return null
  }
}

// ── public API ──────────────────────────────────────────────────────────

/**
 * Create a codec for one state shape.
 *
 * ```ts
 * const codec = createUrlStateCodec<{ theme: string }>({
 *   version: 1,
 *   validate: (v): v is { theme: string } =>
 *     typeof v === "object" && v !== null && typeof (v as any).theme === "string",
 * })
 * const link = `/app?state=${codec.serialize({ theme: "dusk" })}`
 * const restored = codec.parse(new URLSearchParams(location.search).get("state"))
 * ```
 */
export function createUrlStateCodec<T>({ version, validate }: CodecOptions<T>): UrlStateCodec<T> {
  return {
    serialize(state: T): string {
      return toBase64Url(JSON.stringify({ v: version, s: state }))
    },

    parse(encoded: string | null | undefined): T | null {
      if (!encoded || !encoded.trim()) return null

      const json = fromBase64Url(encoded)
      if (json === null) return null

      let parsed: unknown
      try {
        parsed = JSON.parse(json)
      } catch {
        return null
      }

      if (typeof parsed !== "object" || parsed === null) return null
      const envelope = parsed as { v?: unknown; s?: unknown }
      if (envelope.v !== version) return null
      if (!validate(envelope.s)) return null

      return envelope.s
    },
  }
}
