import { forwardRef } from 'react'

const Car = forwardRef(function Car(_props, ref) {
  return (
    <g ref={ref}>
      <rect x="-14" y="-9" width="28" height="18" rx="5" fill="var(--orange)" stroke="var(--ink)" strokeWidth="1.5" />
      <rect x="-4" y="-9" width="12" height="18" rx="3" fill="#fed7aa" stroke="var(--ink)" strokeWidth="1" />
      <circle cx="-8" cy="-9" r="3" fill="var(--ink)" />
      <circle cx="-8" cy="9" r="3" fill="var(--ink)" />
      <circle cx="8" cy="-9" r="3" fill="var(--ink)" />
      <circle cx="8" cy="9" r="3" fill="var(--ink)" />
    </g>
  )
})

export default Car
