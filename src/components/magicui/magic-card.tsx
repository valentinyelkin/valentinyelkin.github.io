import type { ComponentPropsWithoutRef, PointerEvent } from 'react'
import { useMotionTemplate, useSpring } from 'motion/react'
import * as m from 'motion/react-m'

const spotlightSpring = { stiffness: 230, damping: 32 }

// The gradient variant of Magic UI's MagicCard, adapted to a native link.
export function MagicCard({ children, className, ...props }: ComponentPropsWithoutRef<'a'>) {
  const mouseX = useSpring(-180, spotlightSpring)
  const mouseY = useSpring(-180, spotlightSpring)
  const background = useMotionTemplate`radial-gradient(180px circle at ${mouseX}px ${mouseY}px, var(--card-spotlight), transparent)`

  function trackPointer(event: PointerEvent<HTMLAnchorElement>) {
    if (event.pointerType !== 'mouse') return
    const bounds = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - bounds.left
    const y = event.clientY - bounds.top
    if (event.type === 'pointerenter') {
      mouseX.jump(x)
      mouseY.jump(y)
    } else {
      mouseX.set(x)
      mouseY.set(y)
    }
  }

  return <a {...props} className={className ? `shine-border ${className}` : 'shine-border'} onPointerEnter={trackPointer} onPointerMove={trackPointer}>
    <m.span className="magic-card-spotlight" style={{ background }} aria-hidden="true" />
    {children}
  </a>
}
