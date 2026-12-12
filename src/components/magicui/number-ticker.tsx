import { useEffect } from 'react'
import { useReducedMotion, useSpring, useTransform } from 'motion/react'
import * as m from 'motion/react-m'

// Adapted from Magic UI's NumberTicker for whole-number progress counts.
export function NumberTicker({ value, startValue }: { value: number; startValue: number }) {
  const reducedMotion = useReducedMotion()
  const spring = useSpring(startValue, { stiffness: 200, damping: 28 })
  const display = useTransform(spring, latest => String(Math.round(latest)))

  useEffect(() => {
    if (reducedMotion) spring.jump(value)
    else spring.set(value)
  }, [reducedMotion, spring, value])

  return <span className="number-ticker">
    <span className="visually-hidden">{value}</span>
    <m.span aria-hidden="true">{display}</m.span>
  </span>
}
