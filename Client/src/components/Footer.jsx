import { Link } from '../context/RouterContext'
import { IconLogo } from './Icons'

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5 text-ink">
              <IconLogo className="h-6 w-6 text-brand" />
              <span className="font-display text-base font-bold tracking-tight">
                Talk<span className="text-brand">Pdf</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-secondary">
              Retrieval-augmented intelligence for your PDFs. Ask questions, verify exact page citations, and ship answers faster.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Product</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
              <li><a href="/#features" className="transition-colors hover:text-ink">Features</a></li>
              <li><a href="/#how-it-works" className="transition-colors hover:text-ink">How it works</a></li>
              <li><a href="/#pricing" className="transition-colors hover:text-ink">Pricing</a></li>
              <li><Link to="/upload" className="transition-colors hover:text-ink">Upload workspace</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Account</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
              <li><Link to="/login" className="transition-colors hover:text-ink">Log in</Link></li>
              <li><Link to="/signup" className="transition-colors hover:text-ink">Create account</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Stack</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-ink-secondary">
              <li>React + Tailwind CSS</li>
              <li>Vector Search (MongoDB)</li>
              <li>Gemini + LangChain RAG</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-line pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} TalkPdf. Built for fast, grounded document Q&amp;A.</p>
          <div className="flex items-center gap-5">
            <span>Privacy-first indexing</span>
            <span aria-hidden="true">&middot;</span>
            <span>Page-level citations</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
