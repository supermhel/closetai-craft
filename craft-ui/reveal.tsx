"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

interface RevealProps {
  children: ReactNode
  /** Stagger delay in ms — cascade siblings with 60–90ms steps. */
  delay?: number
  className?: string
}

/**
 * Scroll-reveal wrapper. Adds `.ca-reveal` and toggles `.is-revealed` once the
 * element enters the viewport (IntersectionObserver — no scroll listeners, no
 * reflow). Respects prefers-reduced-motion via the CSS in craft.css.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRevealed(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const classes = ["ca-reveal", revealed && "is-revealed", className].filter(Boolean).join(" ")

  return (
    <div
      ref={ref}
      className={classes}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}
