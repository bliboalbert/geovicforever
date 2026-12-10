import { useEffect, useState } from 'react'

const TARGET = new Date('2027-06-20T00:00:00-04:00').getTime()

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function remaining(now: number) {
  const diff = Math.max(0, TARGET - now)
  const days = Math.floor(diff / 86_400_000)
  const hours = Math.floor((diff % 86_400_000) / 3_600_000)
  const minutes = Math.floor((diff % 3_600_000) / 60_000)
  const seconds = Math.floor((diff % 60_000) / 1000)
  return { days, hours, minutes, seconds }
}

export default function Countdown({ label }: { label: string }) {
  const [parts, setParts] = useState<ReturnType<typeof remaining> | null>(null)

  useEffect(() => {
    const tick = () => setParts(remaining(Date.now()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <section className="screen center countdown" aria-label="Countdown to the wedding">
      <div className="inner">
        <p className="section-kicker">{label}</p>
        <div className="count" aria-live="polite" aria-atomic="true">
          <div>
            <strong>{parts ? parts.days : '—'}</strong>
            <span>Days</span>
          </div>
          <div>
            <strong>{parts ? pad(parts.hours) : '—'}</strong>
            <span>Hours</span>
          </div>
          <div>
            <strong>{parts ? pad(parts.minutes) : '—'}</strong>
            <span>Minutes</span>
          </div>
          <div>
            <strong>{parts ? pad(parts.seconds) : '—'}</strong>
            <span>Seconds</span>
          </div>
        </div>
      </div>
    </section>
  )
}
