import type { ComponentPropsWithoutRef, PointerEvent } from 'react'
import { useMotionTemplate, useMotionValue } from 'motion/react'
import * as m from 'motion/react-m'

// The gradient variant of Magic UI's MagicCard, adapted to a native link.
export function MagicCard({ children, className, ...props }: ComponentPropsWithoutRef<'a'>) {
  const mouseX = useMotionValue(-180)
  const mouseY = useMotionValue(-180)
  const background = useMotionTemplate`radial-gradient(180px circle at ${mouseX}px ${mouseY}px, var(--card-spotlight), transparent)`

  function trackPointer(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    mouseX.set(event.clientX - bounds.left)
    mouseY.set(event.clientY - bounds.top)
  }

  return <a {...props} className={className} onPointerEnter={trackPointer} onPointerMove={trackPointer}>
    <m.span className="magic-card-spotlight" style={{ background }} aria-hidden="true" />
    {children}
  </a>
}
