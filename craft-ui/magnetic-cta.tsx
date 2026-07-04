"use client"

import type { ReactNode } from "react"

interface MagneticCTAProps {
  href?: string
  onClick?: () => void
  children: ReactNode
  /** Visual weight. primary = accent fill, ghost = bare. */
  variant?: "primary" | "ghost"
  /** Trailing nested icon (e.g. an up-right arrow SVG). */
  icon?: ReactNode
  className?: string
}

/**
 * Island CTA with the "button-in-button" trailing icon. The pill presses on
 * tap (ca-magnetic) and the nested icon circle drifts diagonally on hover for
 * internal kinetic tension. Pure transform/opacity — GPU-safe.
 *
 * Framework-agnostic: renders <a> for href, <button> otherwise. Swap the <a>
 * for your router's Link component if you have one.
 */
export function MagneticCTA({
  href,
  onClick,
  children,
  variant = "primary",
  icon,
  className,
}: MagneticCTAProps) {
  const base = [
    "ca-magnetic group inline-flex items-center gap-3 rounded-full pl-6 pr-2 py-2 text-sm font-medium",
    variant === "primary"
      ? "bg-[var(--craft-accent)] text-white shadow-[var(--craft-shadow-float)] hover:bg-[var(--craft-accent-deep)]"
      : "bg-[color-mix(in_srgb,var(--craft-fg)_5%,transparent)] text-[var(--craft-fg)] hover:bg-[color-mix(in_srgb,var(--craft-fg)_9%,transparent)]",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  const iconCircle = (
    <span
      className={[
        "ca-magnetic-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
        variant === "primary"
          ? "bg-white/15"
          : "bg-[color-mix(in_srgb,var(--craft-fg)_8%,transparent)]",
      ].join(" ")}
    >
      {icon ?? <DefaultArrow />}
    </span>
  )

  const inner = (
    <>
      <span className="pl-0.5">{children}</span>
      {iconCircle}
    </>
  )

  if (href) {
    return (
      <a href={href} className={base}>
        {inner}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} className={base}>
      {inner}
    </button>
  )
}

function DefaultArrow() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M7 17 17 7" />
      <path d="M7 7h10v10" />
    </svg>
  )
}
