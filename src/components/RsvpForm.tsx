import { useId, useRef, useState, type FormEvent } from 'react'
import BgImage from './BgImage'

type Props = {
  kicker: string
  heading: string
  deadline: string
  submitButtonLabel: string
  endpoint: string
  localStorageKey: string
  imageSrc: string
  imageWebpSrc?: string
  imageAlt: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type FieldErrors = {
  guest?: string
  email?: string
  join?: string
  ride?: string
}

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
  imageWebpSrc,
  imageAlt,
}: Props) {
  const [guest, setGuest] = useState('')
  const [email, setEmail] = useState('')
  const [join, setJoin] = useState('')
  const [diet, setDiet] = useState('')
  const [ride, setRide] = useState('')
  const [status, setStatus] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [busy, setBusy] = useState(false)
  const [buttonLabel, setButtonLabel] = useState(submitButtonLabel)
  const statusRef = useRef<HTMLParagraphElement>(null)
  const guestRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const joinRef = useRef<HTMLFieldSetElement>(null)
  const rideRef = useRef<HTMLFieldSetElement>(null)
  const formId = useId()
  const guestErrorId = `${formId}-guest-error`
  const emailErrorId = `${formId}-email-error`
  const joinErrorId = `${formId}-join-error`
  const rideErrorId = `${formId}-ride-error`

  const stub = import.meta.env.VITE_RSVP_STUB === '1'
  const resolvedEndpoint = import.meta.env.VITE_RSVP_ENDPOINT || endpoint

  function validate(): FieldErrors {
    const next: FieldErrors = {}
    if (!guest.trim()) next.guest = 'Please add your name.'
    if (!EMAIL_RE.test(email.trim())) {
      next.email = 'Please enter a valid email address.'
    }
    if (!join) next.join = 'Please tell us whether you will be there.'
    if (join === 'yes' && !ride) {
      next.ride =
        'Please tell us whether you need transportation to the reception venue.'
    }
    return next
  }

  function focusFirstError(next: FieldErrors) {
    if (next.guest) {
      guestRef.current?.focus()
      return
    }
    if (next.email) {
      emailRef.current?.focus()
      return
    }
    if (next.join) {
      joinRef.current
        ?.querySelector<HTMLInputElement>('input[type="radio"]')
        ?.focus()
      return
    }
    if (next.ride) {
      rideRef.current
        ?.querySelector<HTMLInputElement>('input[type="radio"]')
        ?.focus()
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return

    const nextErrors = validate()
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const message =
        nextErrors.guest ||
        nextErrors.email ||
        nextErrors.join ||
        nextErrors.ride ||
        'Please complete the required fields.'
      setStatus(message)
      focusFirstError(nextErrors)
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
          'Thank you. Your reply is saved (local stub; no email sent). If anything changes, send it again from this browser.',
        )
        setButtonLabel('Update RSVP')
        statusRef.current?.focus()
        return
      }

      // text/plain avoids a CORS preflight; credentials omit keeps the
      // anonymous Apps Script web app from confusing signed-in Google sessions.
      const res = await fetch(resolvedEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        credentials: 'omit',
        redirect: 'follow',
      })
      let data: { ok?: boolean; error?: string } | null = null
      try {
        data = (await res.json()) as { ok?: boolean; error?: string }
      } catch {
        // Apps Script ContentService may return plain text after redirect.
      }
      if (!res.ok || data?.ok === false) {
        const err = data?.error
        if (err === 'invalid email' || err === 'invalid payload') {
          setStatus('Please check your details and try again.')
        } else {
          setStatus(
            'We could not save your reply right now. Please try again in a moment.',
          )
        }
        statusRef.current?.focus()
        return
      }
      setStatus(
        'Thank you. Your reply is saved and a confirmation email is on its way. If anything changes, send it again from this browser.',
      )
      setButtonLabel('Update RSVP')
      statusRef.current?.focus()
    } catch {
      // Typical when the Apps Script deploy is not public (401 → browser CORS).
      setStatus(
        'We could not save your reply right now. Please try again in a moment.',
      )
      statusRef.current?.focus()
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="screen panel" id="rsvp">
      <BgImage
        className="bg"
        src={imageSrc}
        webpSrc={imageWebpSrc}
        alt={imageAlt}
        loading="lazy"
        width={1600}
        height={1066}
      />
      <div className="inner">
        <p className="rsvp-kicker">{kicker}</p>
        <h2>{heading}</h2>
        <p className="rsvp-deadline">{deadline}</p>

        <form className="rsvp-form" noValidate onSubmit={onSubmit}>
          <div className="rsvp-question">
            <label className="rsvp-prompt" htmlFor={`${formId}-guest`}>
              <span className="rsvp-number" aria-hidden="true">
                01
              </span>
              <span>Your name</span>
            </label>
            <input
              ref={guestRef}
              id={`${formId}-guest`}
              name="guest"
              type="text"
              autoComplete="name"
              required
              aria-required="true"
              aria-invalid={errors.guest ? true : undefined}
              aria-describedby={errors.guest ? guestErrorId : undefined}
              value={guest}
              onChange={(e) => {
                setGuest(e.target.value)
                if (errors.guest) {
                  setErrors((prev) => ({ ...prev, guest: undefined }))
                }
              }}
            />
            {errors.guest && (
              <p className="rsvp-field-error" id={guestErrorId} role="alert">
                {errors.guest}
              </p>
            )}
          </div>

          <div className="rsvp-question">
            <label className="rsvp-prompt" htmlFor={`${formId}-email`}>
              <span className="rsvp-number" aria-hidden="true">
                02
              </span>
              <span>Your email</span>
            </label>
            <input
              ref={emailRef}
              id={`${formId}-email`}
              name="email"
              type="email"
              autoComplete="email"
              required
              aria-required="true"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? emailErrorId : undefined}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }))
                }
              }}
            />
            {errors.email && (
              <p className="rsvp-field-error" id={emailErrorId} role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <fieldset
            ref={joinRef}
            className="rsvp-question"
            aria-invalid={errors.join ? true : undefined}
            aria-describedby={errors.join ? joinErrorId : undefined}
          >
            <legend className="rsvp-prompt">
              <span className="rsvp-number" aria-hidden="true">
                03
              </span>
              <span>Will you be joining us?</span>
            </legend>
            <label className="choice">
              <input
                type="radio"
                name="join"
                value="yes"
                required
                checked={join === 'yes'}
                onChange={() => {
                  setJoin('yes')
                  if (errors.join) {
                    setErrors((prev) => ({ ...prev, join: undefined }))
                  }
                }}
              />
              Yes, I will be there
            </label>
            <label className="choice">
              <input
                type="radio"
                name="join"
                value="no"
                checked={join === 'no'}
                onChange={() => {
                  setJoin('no')
                  setRide('')
                  if (errors.join || errors.ride) {
                    setErrors((prev) => ({
                      ...prev,
                      join: undefined,
                      ride: undefined,
                    }))
                  }
                }}
              />
              No, I can&apos;t make it
            </label>
            {errors.join && (
              <p className="rsvp-field-error" id={joinErrorId} role="alert">
                {errors.join}
              </p>
            )}
          </fieldset>

          <div className="rsvp-question">
            <label className="rsvp-prompt" htmlFor={`${formId}-diet`}>
              <span className="rsvp-number" aria-hidden="true">
                04
              </span>
              <span>
                Do you have any food allergies or dietary restrictions we should
                be aware of?
              </span>
            </label>
            <textarea
              id={`${formId}-diet`}
              name="diet"
              rows={3}
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
            />
          </div>

          <fieldset
            ref={rideRef}
            className="rsvp-question"
            aria-invalid={errors.ride ? true : undefined}
            aria-describedby={errors.ride ? rideErrorId : undefined}
          >
            <legend className="rsvp-prompt">
              <span className="rsvp-number" aria-hidden="true">
                05
              </span>
              <span>Will you need transportation to the reception venue?</span>
            </legend>
            <label className="choice">
              <input
                type="radio"
                name="ride"
                value="yes"
                checked={ride === 'yes'}
                onChange={() => {
                  setRide('yes')
                  if (errors.ride) {
                    setErrors((prev) => ({ ...prev, ride: undefined }))
                  }
                }}
              />
              Yes
            </label>
            <label className="choice">
              <input
                type="radio"
                name="ride"
                value="no"
                checked={ride === 'no'}
                onChange={() => {
                  setRide('no')
                  if (errors.ride) {
                    setErrors((prev) => ({ ...prev, ride: undefined }))
                  }
                }}
              />
              No
            </label>
            {errors.ride && (
              <p className="rsvp-field-error" id={rideErrorId} role="alert">
                {errors.ride}
              </p>
            )}
          </fieldset>

          <button
            type="submit"
            className="wedding-button send-reply"
            aria-busy={busy}
            disabled={busy}
          >
            {buttonLabel}
          </button>
          <p
            id="rsvp-status"
            role="status"
            aria-live="polite"
            tabIndex={-1}
            ref={statusRef}
          >
            {status}
          </p>
        </form>
      </div>
    </section>
  )
}
