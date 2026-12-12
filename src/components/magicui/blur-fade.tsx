import type { ReactNode } from 'react'
import { useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'

// Adapted from Magic UI's BlurFade. See LICENSE.md in this directory.
export function BlurFade({ children, offset = 4, blur = 1 }: {
  children: ReactNode
  offset?: number
  blur?: number
}) {
  const reducedMotion = useReducedMotion()

  if (reducedMotion) return <div>{children}</div>

  return <m.div
    initial={{ opacity: 0.76, y: offset, ...(blur ? { filter: `blur(${blur}px)` } : {}) }}
    animate={{ opacity: 1, y: 0, ...(blur ? { filter: 'none' } : {}) }}
    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
  >{children}</m.div>
}
