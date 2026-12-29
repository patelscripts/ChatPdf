import { Link } from '../context/RouterContext'
import { useAuth } from '../context/AuthContext'
import {
  IconArrowRight,
  IconCheck,
  IconFileText,
  IconLayers,
  IconMessage,
  IconQuote,
  IconSearch,
  IconShield,
  IconSparkles,
  IconUpload,
  IconZap,
} from '../components/Icons'

const FEATURES = [
  {
    icon: IconSearch,
    title: 'Hybrid semantic retrieval',
    description:
      'Every PDF is split into context-aware chunks and embedded into vectors so meaning-based questions retrieve the exact passage—not just keyword matches.',
  },
  {
    icon: IconQuote,
    title: 'Verifiable page citations',
    description:
      'Every answer points straight back to the source page and excerpt. Verify claims in seconds without scrolling through 200-page reports.',
  },
  {
    icon: IconZap,
    title: 'Sub-second indexing',
    description:
      'Drag and drop contracts, research papers, or textbooks. Track live parsing, chunking, and embedding status with clear progress indicators.',
  },
  {
    icon: IconLayers,
    title: 'Organized document library',
    description:
      'Keep your uploaded PDFs neatly structured with page counts, chunk metrics, and one-click switching between active conversations.',
  },
  {
    icon: IconShield,
    title: 'Private workspace security',
    description:
      'Isolated per-user collections and authenticated API routes ensure your sensitive documents stay strictly inside your workspace.',
  },
  {
    icon: IconMessage,
    title: 'Conversational follow-ups',
    description:
      'Summarize sections, extract tables into bullet points, compare clauses, and ask follow-up questions that remember your conversation context.',
  },
]

const STEPS = [
  {
    number: '01',
    icon: IconUpload,
    title: 'Upload your PDF',
    description: 'Drop any PDF up to 25 MB. TalkPdf validates the file type and starts parsing instantly.',
  },
  {
    number: '02',
    icon: IconSparkles,
    title: 'Chunk & embed with RAG',
    description: 'Text is segmented into overlapping chunks, converted to embeddings, and stored in MongoDB for fast similarity search.',
  },
  {
    number: '03',
    icon: IconMessage,
    title: 'Ask & cite sources',
    description: 'Chat naturally and receive concise, grounded answers complete with exact page references.',
  },
]

const PLANS = [
  {
    name: 'Starter',
    price: '$0',
    period: '/month',
    description: 'Perfect for students, solo developers, and testing TalkPdf.',
    cta: 'Start free',
    to: '/signup',
    highlighted: false,
    features: [
      'Up to 5 PDF documents',
      '25 MB max file size',
      'Grounded page citations',
      'Light & dark SaaS workspace',
    ],
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/month',
    description: 'For researchers, analysts, and power users working across long docs.',
    cta: 'Get started',
    to: '/signup',
    highlighted: true,
    features: [
      'Unlimited PDF documents',
      'Multi-document RAG chat',
      'Priority embedding queue',
      'Export answers to Markdown',
      'Full chat history sync',
    ],
  },
  {
    name: 'Team',
    price: '$49',
    period: '/seat',
    description: 'Shared knowledge bases with team permissions and audit logs.',
    cta: 'Create team account',
    to: '/signup',
    highlighted: false,
    features: [
      'Shared team PDF spaces',
      'Role-based access control',
      'Dedicated vector namespace',
      'Custom API & SSO options',
    ],
  },
]

export function LandingPage() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="overflow-x-clip">
      {/* Hero */}
      <section className="relative border-b border-line bg-canvas">
        <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="bg-saas-grid pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_75%_60%_at_50%_0%,#000_40%,transparent_100%)]" aria-hidden="true" />

        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-elevated px-3.5 py-1.5 text-xs font-medium text-ink-secondary shadow-xs">
              <span className="h-2 w-2 rounded-full bg-success" aria-hidden="true" />
              <span>Powered by Retrieval-Augmented Generation (RAG)</span>
            </div>

            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
              Turn every PDF into an{' '}
              <span className="text-brand">instant answer engine</span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-ink-secondary sm:text-lg">
              Upload research papers, legal contracts, or product specs and chat with them directly. TalkPdf retrieves exact passages and cites every source page so you never guess.
            </p>

            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to={isAuthenticated ? '/upload' : '/signup'}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-brand-ink shadow-sm transition-colors hover:bg-brand-hover sm:w-auto"
              >
                {isAuthenticated ? 'Open PDF workspace' : 'Upload your first PDF'}
                <IconArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/upload"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface-elevated px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-subtle sm:w-auto"
              >
                <IconUpload className="h-4 w-4 text-ink-secondary" />
                Try upload page
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="h-3.5 w-3.5 text-success" />
                No credit card required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="h-3.5 w-3.5 text-success" />
                Page-level citations included
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconCheck className="h-3.5 w-3.5 text-success" />
                Light &amp; Dark mode built in
              </span>
            </div>
          </div>

          {/* Interactive-style SaaS Product Preview */}
          <div className="mx-auto mt-14 max-w-5xl">
            <div className="overflow-hidden rounded-2xl border border-line bg-surface-elevated shadow-xl shadow-slate-950/5 dark:shadow-black/40">
              {/* Browser Chrome */}
              <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
                <div className="flex items-center gap-2" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-line-strong/60" />
                  <span className="h-2.5 w-2.5 rounded-full bg-line-strong/60" />
                  <span className="h-2.5 w-2.5 rounded-full bg-line-strong/60" />
                </div>
                <span className="rounded-md border border-line bg-surface-elevated px-3 py-1 font-mono text-xs text-ink-muted">
                  talkpdf.app / workspace / q4-roadmap
                </span>
                <span className="hidden rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-semibold text-success sm:inline-flex">
                  Indexed &middot; 142 chunks
                </span>
              </div>

              {/* Split Workspace */}
              <div className="grid divide-y divide-line md:grid-cols-12 md:divide-x md:divide-y-0">
                {/* Mock PDF Sidebar */}
                <div className="bg-surface/60 p-5 md:col-span-5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
                        <IconFileText className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="font-mono text-xs font-medium text-ink">Q4_Product_Roadmap.pdf</p>
                        <p className="text-[11px] text-ink-muted">28 pages &middot; 2.4 MB</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3 rounded-xl border border-line bg-surface-elevated p-4 text-xs leading-relaxed text-ink-secondary">
                    <div className="flex items-center justify-between text-[11px] font-medium text-ink-muted">
                      <span>SECTION 3.2</span>
                      <span className="font-mono">Page 14</span>
                    </div>
                    <p className="font-semibold text-ink">Latency Targets for Vector Retrieval</p>
                    <p>
                      Hybrid search combining dense embeddings with BM25 reranking reduced p95 retrieval latency from{' '}
                      <mark className="rounded bg-brand-soft px-1 py-0.5 font-medium text-brand">
                        840 ms to 210 ms
                      </mark>{' '}
                      across collections exceeding 100k chunks.
                    </p>
                    <div className="space-y-1.5 pt-1" aria-hidden="true">
                      <div className="h-2 w-full rounded bg-surface-subtle" />
                      <div className="h-2 w-5/6 rounded bg-surface-subtle" />
                      <div className="h-2 w-2/3 rounded bg-surface-subtle" />
                    </div>
                  </div>
                </div>

                {/* Mock RAG Chat Pane */}
                <div className="flex flex-col justify-between p-5 md:col-span-7">
                  <div className="space-y-4">
                    <div className="ml-auto max-w-md rounded-2xl rounded-br-sm bg-brand px-4 py-2.5 text-sm text-brand-ink">
                      What latency improvement did hybrid search achieve in Q4?
                    </div>

                    <div className="flex gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                        <IconSparkles className="h-4 w-4" />
                      </span>
                      <div className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                        <p className="text-ink">
                          Hybrid search lowered <strong>p95 retrieval latency by 75%</strong>, dropping from{' '}
                          <span className="font-mono text-xs font-medium text-ink">840 ms</span> down to{' '}
                          <span className="font-mono text-xs font-medium text-ink">210 ms</span> on collections with more than 100,000 chunks.
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <span className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 font-mono text-[11px] font-medium text-brand">
                            <IconQuote className="h-3 w-3" />
                            Page 14 &middot; Sec 3.2
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 font-mono text-[11px] text-ink-muted">
                            Similarity 0.94
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs text-ink-muted">
                    <span>Ask a follow-up question about this PDF…</span>
                    <span className="rounded-md bg-brand-soft px-2 py-1 font-mono text-[11px] font-semibold text-brand">
                      Enter &#8629;
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="border-b border-line bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
          <div>
            <p className="font-display text-2xl font-bold text-ink sm:text-3xl">210 ms</p>
            <p className="mt-1 text-sm text-ink-secondary">Median vector lookup</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-ink sm:text-3xl">100%</p>
            <p className="mt-1 text-sm text-ink-secondary">Cited source answers</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-ink sm:text-3xl">25 MB</p>
            <p className="mt-1 text-sm text-ink-secondary">Max PDF upload size</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-ink sm:text-3xl">Light + Dark</p>
            <p className="mt-1 text-sm text-ink-secondary">System-aware UI theme</p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20 border-b border-line bg-canvas py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">Capabilities</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Everything you need to talk to complex documents
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary">
              Built like modern SaaS software—fast, focused, and designed to keep answers grounded in your actual files.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((item) => {
              const Icon = item.icon
              return (
                <article
                  key={item.title}
                  className="rounded-2xl border border-line bg-surface-elevated p-6 transition-colors hover:border-line-strong"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 border-b border-line bg-surface py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">How it works</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              From static PDF to live conversation in three steps
            </h2>
          </div>

          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {STEPS.map((step) => {
              const Icon = step.icon
              return (
                <div
                  key={step.number}
                  className="relative rounded-2xl border border-line bg-surface-elevated p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono text-sm font-semibold text-ink-muted">{step.number}</span>
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{step.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-20 border-b border-line bg-canvas py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-brand">Pricing</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Simple, transparent plans
            </h2>
            <p className="mt-4 text-base text-ink-secondary">
              Start free with your local RAG stack and upgrade when your document library grows.
            </p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-3">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`flex flex-col rounded-2xl border p-7 ${
                  plan.highlighted
                    ? 'border-brand bg-surface-elevated shadow-lg shadow-brand/10 ring-1 ring-brand/20'
                    : 'border-line bg-surface-elevated'
                }`}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold text-ink">{plan.name}</h3>
                  {plan.highlighted && (
                    <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
                      Popular
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-display text-4xl font-bold tracking-tight text-ink">{plan.price}</span>
                  <span className="text-sm text-ink-muted">{plan.period}</span>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{plan.description}</p>

                <ul className="mt-6 flex-1 space-y-3 text-sm text-ink-secondary">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <IconCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={plan.to}
                  className={`mt-8 inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    plan.highlighted
                      ? 'bg-brand text-brand-ink hover:bg-brand-hover'
                      : 'border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-subtle'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-canvas py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-8 text-center sm:p-14">
            <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Ready to chat with your documents?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-base text-ink-secondary">
                Create your account in seconds, upload a PDF, and experience clean, citation-backed RAG answers.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to={isAuthenticated ? '/upload' : '/signup'}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-hover sm:w-auto"
                >
                  {isAuthenticated ? 'Go to upload page' : 'Create free account'}
                  <IconArrowRight className="h-4 w-4" />
                </Link>
                {!isAuthenticated && (
                  <Link
                    to="/login"
                    className="inline-flex w-full items-center justify-center rounded-xl border border-line bg-surface-elevated px-6 py-3 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle sm:w-auto"
                  >
                    Log in
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
