import { useState } from 'react'

type Props = {
  kicker: string
  heading: string
  deadline: string
  submitButtonLabel: string
  endpoint: string
  localStorageKey: string
  imageSrc: string
  imageAlt: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function getReplyId(key: string) {
  try {
    const existing = localStorage.getItem(key)
    if (existing) return existing
    const id = crypto.randomUUID()
    localStorage.setItem(key, id)
    return id
  } catch {
    return crypto.randomUUID()
  }
}

export default function RsvpForm({
  kicker,
  heading,
  deadline,
  submitButtonLabel,
  endpoint,
  localStorageKey,
  imageSrc,
  imageAlt,
}: Props) {
  const [guest, setGuest] = useState('')
  const [email, setEmail] = useState('')
  const [join, setJoin] = useState('')
  const [diet, setDiet] = useState('')
  const [ride, setRide] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [buttonLabel, setButtonLabel] = useState(submitButtonLabel)

  const stub = import.meta.env.VITE_RSVP_STUB === '1'
  const resolvedEndpoint = import.meta.env.VITE_RSVP_ENDPOINT || endpoint

  async function onSend() {
    if (busy) return

    if (!guest.trim() || !EMAIL_RE.test(email.trim()) || !join) {
      setStatus(
        'Please add your name, your email, and tell us whether you will be there.',
      )
      return
    }
    if (join === 'yes' && !ride) {
      setStatus(
        'Please tell us whether you need transportation to the reception venue.',
      )
      return
    }

    setBusy(true)
    setStatus('Sending your reply…')

    const payload = {
      replyId: getReplyId(localStorageKey),
      name: guest.trim(),
      email: email.trim(),
      attending: join,
      dietary: diet.trim(),
      transportation: join === 'yes' ? ride : '',
    }

    try {
      if (stub) {
        await new Promise((r) => setTimeout(r, 400))
        setStatus(
          'Thank you. Your reply is saved (local stub). If anything changes, send it again from this browser.',
        )
        setButtonLabel('Update RSVP')
        return
      }

      const res = await fetch(resolvedEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      })
      let ok = res.ok
      try {
        const data = await res.json()
        if (data && data.ok === false) ok = false
      } catch {
        // Apps Script sometimes returns plain text
      }
      if (!ok) throw new Error('save failed')
      setStatus(
        'Thank you. Your reply is saved. If anything changes, send it again from this browser.',
      )
      setButtonLabel('Update RSVP')
    } catch {
      setStatus(
        'We could not save your reply. Please check your connection and try again.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="screen panel" id="rsvp">
      <img className="bg" src={imageSrc} alt={imageAlt} loading="lazy" />
      <div className="inner">
        <p className="rsvp-kicker">{kicker}</p>
        <h2>{heading}</h2>
        <p className="rsvp-deadline">{deadline}</p>

        <div className="rsvp-question">
          <label className="rsvp-prompt" htmlFor="guest">
            <span className="rsvp-number" aria-hidden="true">
              01
            </span>
            <span>Your name</span>
          </label>
          <input
            id="guest"
            type="text"
            autoComplete="name"
            value={guest}
            onChange={(e) => setGuest(e.target.value)}
          />
        </div>

        <div className="rsvp-question">
          <label className="rsvp-prompt" htmlFor="email">
            <span className="rsvp-number" aria-hidden="true">
              02
            </span>
            <span>Your email</span>
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="rsvp-question">
          <p className="rsvp-prompt">
            <span className="rsvp-number" aria-hidden="true">
              03
            </span>
            <span>Will you be joining us?</span>
          </p>
          <label className="choice">
            <input
              type="radio"
              name="join"
              value="yes"
              checked={join === 'yes'}
              onChange={() => setJoin('yes')}
            />
            Yes, I will be there
          </label>
          <label className="choice">
            <input
              type="radio"
              name="join"
              value="no"
              checked={join === 'no'}
              onChange={() => setJoin('no')}
            />
            No, I can&apos;t make it
          </label>
        </div>

        <div className="rsvp-question">
          <label className="rsvp-prompt" htmlFor="diet">
            <span className="rsvp-number" aria-hidden="true">
              04
            </span>
            <span>
              Do you have any food allergies or dietary restrictions we should
              be aware of?
            </span>
          </label>
          <textarea
            id="diet"
            rows={3}
            value={diet}
            onChange={(e) => setDiet(e.target.value)}
          />
        </div>

        <div className="rsvp-question">
          <p className="rsvp-prompt">
            <span className="rsvp-number" aria-hidden="true">
              05
            </span>
            <span>Will you need transportation to the reception venue?</span>
          </p>
          <label className="choice">
            <input
              type="radio"
              name="ride"
              value="yes"
              checked={ride === 'yes'}
              onChange={() => setRide('yes')}
            />
            Yes
          </label>
          <label className="choice">
            <input
              type="radio"
              name="ride"
              value="no"
              checked={ride === 'no'}
              onChange={() => setRide('no')}
            />
            No
          </label>
        </div>

        <button
          type="button"
          className="wedding-button send-reply"
          aria-busy={busy}
          onClick={onSend}
        >
          {buttonLabel}
        </button>
        <p id="rsvp-status" role="status">
          {status}
        </p>
      </div>
    </section>
  )
}
