import { type FormEvent, useState } from 'react'

type FormState = {
  role: string
  firstName: string
  lastName: string
  email: string
  restaurantName: string
  phone: string
  message: string
}

const INITIAL: FormState = {
  role: '',
  firstName: '',
  lastName: '',
  email: '',
  restaurantName: '',
  phone: '',
  message: '',
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[\d\s+()-]+$/

type Errors = Partial<Record<keyof FormState, string>>

function validate(v: FormState): Errors {
  const e: Errors = {}
  if (!v.firstName.trim()) e.firstName = 'First name is required'
  else if (v.firstName.trim().length < 2) e.firstName = 'Must be at least 2 characters'

  if (!v.lastName.trim()) e.lastName = 'Last name is required'
  else if (v.lastName.trim().length < 2) e.lastName = 'Must be at least 2 characters'

  if (!v.email.trim()) e.email = 'Email is required'
  else if (!EMAIL_RE.test(v.email)) e.email = 'Enter a valid email address'

  if (!v.phone.trim()) e.phone = 'Contact number is required'
  else if (v.phone.trim().length < 10) e.phone = 'Enter a valid phone number'
  else if (!PHONE_RE.test(v.phone)) e.phone = 'Only digits, spaces, +, -, (, ) allowed'

  if (v.role.trim() && v.role.trim().length < 2) e.role = 'Must be at least 2 characters'
  if (v.restaurantName.trim() && v.restaurantName.trim().length < 2)
    e.restaurantName = 'Must be at least 2 characters'
  if (v.message.trim() && v.message.trim().length < 10)
    e.message = 'Must be at least 10 characters'

  return e
}

type Status = 'idle' | 'submitting' | 'success' | 'error'

type Props = {
  onSuccess?: () => void
}

export function ContactForm({ onSuccess }: Props) {
  const [state, setState] = useState<FormState>(INITIAL)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [errorMessage, setErrorMessage] = useState<string>('')

  const set =
    <K extends keyof FormState>(key: K) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setState((s) => ({ ...s, [key]: e.target.value }))
      if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
    }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const v = validate(state)
    setErrors(v)
    if (Object.keys(v).length > 0) return

    setStatus('submitting')
    setErrorMessage('')

    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined
    const payload = {
      role: state.role.trim(),
      firstName: state.firstName.trim(),
      lastName: state.lastName.trim(),
      email: state.email.trim(),
      restaurantName: state.restaurantName.trim(),
      phone: state.phone.trim(),
      message: state.message.trim(),
    }

    try {
      if (!endpoint) {
        // Dev fallback — no service wired up yet.
        console.log('[ContactForm] submission (no endpoint configured):', payload)
        await new Promise((resolve) => setTimeout(resolve, 600))
      } else {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload),
        })
        if (!res.ok) throw new Error(`Request failed (${res.status})`)
      }

      setStatus('success')
      setState(INITIAL)
      onSuccess?.()
    } catch (err) {
      setStatus('error')
      setErrorMessage(err instanceof Error ? err.message : 'Something went wrong')
    }
  }

  if (status === 'success') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand">
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M5 12l4 4 10-10"
              fill="none"
              stroke="var(--color-brand-ink)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <h3 className="text-lg font-semibold text-ink">Thanks — we'll be in touch</h3>
        <p className="max-w-xs text-sm text-muted">
          We've received your message and will reply within 24 hours.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-2 text-sm font-medium text-ink underline underline-offset-4 hover:text-ink-2"
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <Field label="Role" error={errors.role}>
        <input
          type="text"
          value={state.role}
          onChange={set('role')}
          placeholder="e.g., Owner, Manager"
          autoComplete="organization-title"
          className={fieldCls(errors.role)}
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="First Name" required error={errors.firstName}>
          <input
            type="text"
            value={state.firstName}
            onChange={set('firstName')}
            placeholder="John"
            autoComplete="given-name"
            required
            className={fieldCls(errors.firstName)}
          />
        </Field>
        <Field label="Last Name" required error={errors.lastName}>
          <input
            type="text"
            value={state.lastName}
            onChange={set('lastName')}
            placeholder="Doe"
            autoComplete="family-name"
            required
            className={fieldCls(errors.lastName)}
          />
        </Field>
      </div>

      <Field label="Email" required error={errors.email}>
        <input
          type="email"
          value={state.email}
          onChange={set('email')}
          placeholder="john@example.com"
          autoComplete="email"
          required
          className={fieldCls(errors.email)}
        />
      </Field>

      <Field label="Restaurant Name" error={errors.restaurantName}>
        <input
          type="text"
          value={state.restaurantName}
          onChange={set('restaurantName')}
          placeholder="Your restaurant"
          autoComplete="organization"
          className={fieldCls(errors.restaurantName)}
        />
      </Field>

      <Field label="Contact Number" required error={errors.phone}>
        <input
          type="tel"
          inputMode="tel"
          value={state.phone}
          onChange={set('phone')}
          placeholder="+44 1234 567890"
          autoComplete="tel"
          required
          className={fieldCls(errors.phone)}
        />
      </Field>

      <Field label="Type a Message" error={errors.message}>
        <textarea
          rows={4}
          value={state.message}
          onChange={set('message')}
          placeholder="Tell us about your needs…"
          className={`${fieldCls(errors.message)} resize-y`}
        />
      </Field>

      {status === 'error' && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage || 'Something went wrong. Please try again.'}
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-sm font-semibold uppercase tracking-wider text-brand-ink transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === 'submitting' ? 'Sending…' : 'Book Demo'}
        {status !== 'submitting' && (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path
              d="M3 7h8m-3-3l3 3-3 3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>
    </form>
  )
}

function fieldCls(hasError: string | undefined) {
  return `w-full rounded-xl border bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted-2 transition-colors focus:outline-none focus:ring-2 focus:ring-brand/40 ${
    hasError ? 'border-red-400 focus:border-red-500' : 'border-border focus:border-ink-2'
  }`
}

function Field({
  label,
  required = false,
  error,
  children,
}: {
  label: string
  required?: boolean
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-ink">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}
