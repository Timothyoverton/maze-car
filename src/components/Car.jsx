import { forwardRef } from 'react'

const Car = forwardRef(function Car(_props, ref) {
  return (
    <g ref={ref}>
      <rect x="-14" y="-9" width="14" height="18" rx="4" fill="#dc2626" stroke="var(--ink)" strokeWidth="1.5" />
      <polygon points="0,-9 7,-9 16,0 7,9 0,9" fill="#16a34a" stroke="var(--ink)" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="-5" y="-6" width="11" height="12" rx="2" fill="var(--ink)" opacity="0.55" />
      <circle cx="-9" cy="-9" r="3" fill="var(--ink)" />
      <circle cx="-9" cy="9" r="3" fill="var(--ink)" />
      <circle cx="7" cy="-9" r="3" fill="var(--ink)" />
      <circle cx="7" cy="9" r="3" fill="var(--ink)" />
    </g>
  )
})

export default Car
