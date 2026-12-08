import { useId } from 'react'

export function Logo({ light }: { light: boolean }) {
  return (
    <div className="brand">
      {light ? (
        <svg viewBox="0 0 42 42" aria-hidden="true">
          <defs>
            <linearGradient id="leaf" x2="1" y2="1">
              <stop stopColor="#f9d8d1" />
              <stop offset=".45" stopColor="#ca8b8d" />
              <stop offset=".58" stopColor="#ffe8dd" />
              <stop offset="1" stopColor="#577e65" />
            </linearGradient>
          </defs>
          <path
            fill="url(#leaf)"
            d="M2 36C3 12 16 11 25 10Q36 9 40 3C37 31 26 32 17 32Q8 31 2 36Z"
          />
        </svg>
      ) : (
        <img alt="" src="/kirium.svg" />
      )}
      <span>KIRIUM</span>
    </div>
  )
}

// These isolated textures contain only the decorative folds from the supplied artwork.
export function Ribbon({
  variant = 'rise',
}: {
  variant?: 'rise' | 'fall' | 'crest' | 'card'
}) {
  return <span className={'ribbon ' + variant} aria-hidden="true" />
}

export function Gauge({
  value,
  large = false,
  children,
}: {
  value: number | null
  large?: boolean
  children: React.ReactNode
}) {
  const id = useId()
  return (
    <div className={'gauge ' + (large ? 'large' : 'small')}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1=".9" y2=".15">
            <stop stopColor="var(--ring-shadow)" />
            <stop offset=".48" stopColor="var(--ring)" />
            <stop offset=".82" stopColor="var(--ring-hi)" />
            <stop offset="1" stopColor="var(--ring-end)" />
          </linearGradient>
        </defs>
        <circle
          className="track"
          cx="60"
          cy="60"
          r="52"
          pathLength="100"
          strokeDasharray={large ? '100 0' : '72 100'}
          transform={'rotate(' + (large ? 90 : 140) + ' 60 60)'}
        />
        {value !== null && (
          <circle
            cx="60"
            cy="60"
            r="52"
            pathLength="100"
            stroke={'url(#' + id + ')'}
            strokeDasharray={(large ? value : value * 0.72) + ' 100'}
            transform={'rotate(' + (large ? 90 : 140) + ' 60 60)'}
          />
        )}
      </svg>
      <div className="gauge-body">{children}</div>
    </div>
  )
}

export function Chart({
  points,
  max,
}: {
  points: number[] | null
  max: number
}) {
  const id = useId()
  const line = points
    ?.map(
      (y, i) =>
        (i ? 'L' : 'M') +
        ((i * 240) / (points.length - 1)).toFixed(1) +
        ' ' +
        (60 - (y / max) * 60).toFixed(1),
    )
    .join(' ')
  return (
    <svg
      className="chart"
      viewBox="0 0 240 60"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".47" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
        </linearGradient>
      </defs>
      {line && (
        <>
          <path d={line + ' L240 60 H0Z'} fill={'url(#' + id + ')'} />
          <path
            d={line}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  )
}
