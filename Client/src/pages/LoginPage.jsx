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

export function LoginPage() {
  const { navigate } = useRouter()
  const { login } = useAuth()
  const formRef = useRef(null)
  useFormValidationSync(formRef)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [resetNotice, setResetNotice] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResetNotice(false)

    if (!e.currentTarget.checkValidity()) {
      const firstInvalid = e.currentTarget.querySelector(':invalid')
      firstInvalid?.focus()
      return
    }

    setSubmitting(true)
    try {
      await login({ email, password })
      navigate('/upload')
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.')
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
              Welcome back to your PDF workspace.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-secondary">
              Pick up where you left off—review indexed documents, run semantic queries, and inspect exact source citations.
            </p>

            <ul className="mt-8 space-y-3 text-sm text-ink-secondary">
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <IconCheck className="h-3.5 w-3.5" />
                </span>
                Isolated vector collections per user
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <IconCheck className="h-3.5 w-3.5" />
                </span>
                Instant drag-and-drop PDF ingestion
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <IconCheck className="h-3.5 w-3.5" />
                </span>
                Works seamlessly in light and dark mode
              </li>
            </ul>
          </div>

          <blockquote className="relative rounded-2xl border border-line bg-surface-elevated p-5 text-xs leading-relaxed text-ink-secondary">
            &ldquo;TalkPdf saves hours every week when reviewing dense architecture RFCs and research papers.&rdquo;
            <footer className="mt-2 font-semibold text-ink">Alex Rivera &middot; ML Engineer</footer>
          </blockquote>
        </div>

        {/* Right Sign-In Form */}
        <div className="p-6 sm:p-10 lg:col-span-7 lg:p-12">
          <div className="mx-auto w-full max-w-md">
            <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Sign in to TalkPdf
            </h1>
            <p className="mt-2 text-sm text-ink-secondary">
              New here?{' '}
              <Link to="/signup" className="font-semibold text-brand hover:underline">
                Create an account
              </Link>
            </p>

            {/* Primary Email / Password Form */}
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

              {resetNotice && (
                <div
                  role="status"
                  className="rounded-xl border border-brand/25 bg-brand-soft px-3.5 py-3 text-sm text-brand"
                >
                  Password reset isn&apos;t enabled yet. Contact your admin or create a new account.
                </div>
              )}

              <div className="field-group">
                <label htmlFor="login-email" className="block text-sm font-medium text-ink">
                  Email address
                </label>
                <span id="login-email-hint" className="mt-0.5 block text-xs text-ink-muted">
                  Format: you@example.com
                </span>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  aria-describedby="login-email-hint"
                  data-error="login-email-error"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="form-input mt-1.5"
                />
                <div id="login-email-error" className="field-error">
                  <IconAlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Enter an email address in the format you@example.com.</span>
                </div>
              </div>

              <div className="field-group">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="block text-sm font-medium text-ink">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setResetNotice(true)}
                    className="cursor-pointer text-xs font-medium text-brand hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    enterKeyHint="done"
                    data-error="login-password-error"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
                <div id="login-password-error" className="field-error">
                  <IconAlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Please enter your password.</span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-ink-secondary">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-line-strong"
                  />
                  <span>Keep me signed in</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-brand-ink shadow-sm transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-65"
              >
                {submitting ? 'Signing in…' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
