import { useState, useRef } from 'react'
import { Link, useRouter } from '../context/RouterContext'
import { useAuth } from '../context/AuthContext'
import { useFormValidationSync } from '../hooks/useFormValidationSync'
import {
  IconAlertCircle,
  IconCheck,
  IconEye,
  IconEyeOff,
  IconLogo,
} from '../components/Icons'

const PASSWORD_PATTERN = '(?=.*\\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[\\W_]).{8,}'

export function SignupPage() {
  const { navigate } = useRouter()
  const { signup } = useAuth()
  const formRef = useRef(null)
  useFormValidationSync(formRef)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!e.currentTarget.checkValidity()) {
      const firstInvalid = e.currentTarget.querySelector(':invalid')
      firstInvalid?.focus()
      return
    }

    setSubmitting(true)
    try {
      await signup({ name, email, password })
      navigate('/upload')
    } catch (err) {
      setError(err.message || 'Unable to create account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid w-full overflow-hidden rounded-3xl border border-line bg-surface-elevated shadow-xl shadow-slate-950/5 dark:shadow-black/40 lg:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-line bg-surface p-10 lg:col-span-5 lg:flex">
          <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
          <div className="relative">
            <div className="inline-flex items-center gap-2.5 text-ink">
              <IconLogo className="h-7 w-7 text-brand" />
              <span className="font-display text-lg font-bold tracking-tight">
                Talk<span className="text-brand">Pdf</span>
              </span>
            </div>

            <h2 className="mt-10 font-display text-3xl font-bold tracking-tight text-ink">
              Start chatting with your PDFs in minutes.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
              Get your personal RAG workspace with fast PDF uploads, page citations, and clean light/dark ergonomics.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-ink-secondary">
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <IconCheck className="h-3.5 w-3.5" />
                </span>
                Free Starter tier with 5 PDF uploads
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <IconCheck className="h-3.5 w-3.5" />
                </span>
                No credit card required to begin
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <IconCheck className="h-3.5 w-3.5" />
                </span>
                Ready for your Gemini + MongoDB backend
              </li>
            </ul>
          </div>

          <div className="relative rounded-2xl border border-line bg-surface-elevated p-5 text-xs text-ink-secondary">
            <p className="font-semibold text-ink">Grounded answers</p>
            <p className="mt-1.5 leading-relaxed">
              Every uploaded PDF is chunked, embedded with Gemini, and stored in MongoDB with page metadata so answers cite real source pages.
            </p>
          </div>
        </div>

        {/* Right Sign-Up Form */}
        <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto w-full max-w-md">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-brand hover:underline">
                Sign in
              </Link>
            </p>

            <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm text-danger"
                >
                  <IconAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="field-group">
                <label htmlFor="signup-name" className="block text-sm font-medium text-ink">
                  Full name
                </label>
                <input
                  id="signup-name"
                  name="fullname"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  enterKeyHint="next"
                  data-error="signup-name-error"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="form-input mt-1.5"
                />
                <div id="signup-name-error" className="field-error">
                  <IconAlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Enter your full name (at least 2 characters).</span>
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="signup-email" className="block text-sm font-medium text-ink">
                  Email address
                </label>
                <span id="signup-email-hint" className="mt-0.5 block text-xs text-ink-muted">
                  Format: you@example.com
                </span>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  aria-describedby="signup-email-hint"
                  data-error="signup-email-error"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="form-input mt-1.5"
                />
                <div id="signup-email-error" className="field-error">
                  <IconAlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Enter an email address in the format you@example.com.</span>
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="signup-password" className="block text-sm font-medium text-ink">
                  Password
                </label>
                <ul
                  id="signup-password-rules"
                  className="password-rules mt-1 grid grid-cols-1 gap-x-4 gap-y-0.5 text-xs text-ink-muted sm:grid-cols-2"
                >
                  <li>&bull; At least 8 characters</li>
                  <li>&bull; Uppercase &amp; lowercase letter</li>
                  <li>&bull; At least one number</li>
                  <li>&bull; One special character</li>
                </ul>
                <div className="relative mt-2">
                  <input
                    id="signup-password"
                    name="new-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    pattern={PASSWORD_PATTERN}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    aria-describedby="signup-password-rules"
                    data-error="signup-password-error"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="form-input pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-md p-1.5 text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink"
                  >
                    {showPassword ? <IconEyeOff className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
                  </button>
                </div>
                <div id="signup-password-error" className="field-error">
                  <IconAlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Password doesn&apos;t meet all the requirements listed above.</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-brand-ink shadow-sm transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-65"
              >
                {submitting ? 'Creating account…' : 'Create Account'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
