import { useState, useRef, useMemo, useEffect } from 'react'
import { Link } from '../context/RouterContext'
import { useAuth } from '../context/AuthContext'
import { apiFetch } from '../utils/api'
import {
  useDocuments,
  formatBytes,
  formatRelativeDate,
} from '../context/DocumentsContext'
import { ChatMessage } from '../components/ChatMessage'
import { PdfViewerModal } from '../components/PdfViewerModal'
import {
  IconAlertCircle,
  IconCheckCircle,
  IconEye,
  IconFileText,
  IconQuote,
  IconSearch,
  IconSend,
  IconSparkles,
  IconTrash,
  IconUpload,
} from '../components/Icons'

const SUGGESTIONS = [
  'Summarize the key takeaways',
  'What are the main metrics cited?',
  'List action items or next steps',
]

export function UploadPage() {
  const { user, isAuthenticated, loading: authLoading } = useAuth()
  const { docs, loading: docsLoading, uploadFiles, deleteDoc, announcement } = useDocuments()

  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadErrors, setUploadErrors] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedDocId, setSelectedDocId] = useState(null)
  const [viewerState, setViewerState] = useState(null)

  const [chatByDoc, setChatByDoc] = useState({})
  const [prompt, setPrompt] = useState('')
  const [sending, setSending] = useState(false)
  const [chatError, setChatError] = useState('')

  const activeDoc = useMemo(() => {
    if (selectedDocId) {
      const found = docs.find((d) => d.id === selectedDocId)
      if (found) return found
    }
    return docs[0] ?? null
  }, [docs, selectedDocId])

  useEffect(() => {
    if (!isAuthenticated || !activeDoc || activeDoc.status !== 'ready') return
    if (activeDoc.id.startsWith('temp_')) return

    let active = true
    apiFetch(`/chat/${activeDoc.id}`)
      .then((data) => {
        if (active) {
          setChatByDoc((prev) => ({ ...prev, [activeDoc.id]: data.messages || [] }))
        }
      })
      .catch(() => {
        // Keep existing local view on transient load error
      })

    return () => {
      active = false
    }
  }, [isAuthenticated, activeDoc])

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return docs
    return docs.filter((d) => d.name.toLowerCase().includes(q))
  }, [docs, searchQuery])

  const totals = useMemo(() => {
    return docs.reduce(
      (acc, d) => {
        acc.pages += d.pages || 0
        acc.chunks += d.chunks || 0
        acc.bytes += d.sizeBytes || 0
        return acc
      },
      { pages: 0, chunks: 0, bytes: 0 },
    )
  }, [docs])

  const handleFiles = async (fileList) => {
    if (!fileList || fileList.length === 0) return
    if (!isAuthenticated) {
      setUploadErrors([{ name: 'Sign in required', reason: 'Please log in before uploading PDFs.' }])
      return
    }
    const { rejected } = await uploadFiles(fileList)
    setUploadErrors(rejected)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isDragging) setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false)
    }
  }

  const handleDelete = async (docId) => {
    try {
      await deleteDoc(docId)
      setChatByDoc((prev) => {
        const next = { ...prev }
        delete next[docId]
        return next
      })
      if (selectedDocId === docId) setSelectedDocId(null)
    } catch (err) {
      setUploadErrors([{ name: 'Delete failed', reason: err.message }])
    }
  }

  const activeMessages = activeDoc ? chatByDoc[activeDoc.id] || [] : []

  const sendQuestion = async (text) => {
    const trimmed = text.trim()
    if (!trimmed || !activeDoc || activeDoc.status !== 'ready' || sending) return

    setChatError('')
    setSending(true)
    setPrompt('')

    try {
      const data = await apiFetch('/chat', {
        method: 'POST',
        body: JSON.stringify({
          documentId: activeDoc.id,
          question: trimmed,
        }),
      })

      setChatByDoc((prev) => ({
        ...prev,
        [activeDoc.id]: [
          ...(prev[activeDoc.id] || []),
          data.userMessage,
          data.assistantMessage,
        ],
      }))
    } catch (err) {
      setChatError(err.message || 'Could not get an answer right now.')
      setPrompt(trimmed)
    } finally {
      setSending(false)
    }
  }

  const handleChatSubmit = (e) => {
    e.preventDefault()
    sendQuestion(prompt)
  }

  if (!authLoading && !isAuthenticated) {
    return (
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-lg flex-col items-center justify-center px-4 py-16 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <IconUpload className="h-6 w-6" />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-ink">
          Sign in to upload &amp; chat with PDFs
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          Your documents and vector embeddings are kept private to your account.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/login"
            className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-hover"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="rounded-xl border border-line bg-surface-elevated px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-subtle"
          >
            Create account
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl overflow-x-hidden px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div role="status" aria-live="polite" className="visually-hidden">
        {announcement}
      </div>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-brand">Workspace</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Upload &amp; manage PDFs
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {user ? `Signed in as ${user.name}. Upload PDFs to index them for RAG Q&A.` : 'Loading workspace…'}
          </p>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface-elevated p-4">
          <p className="text-xs font-medium text-ink-muted">Documents</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{docs.length}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface-elevated p-4">
          <p className="text-xs font-medium text-ink-muted">Total pages</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{totals.pages}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface-elevated p-4">
          <p className="text-xs font-medium text-ink-muted">Vector chunks</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{totals.chunks}</p>
        </div>
        <div className="rounded-2xl border border-line bg-surface-elevated p-4">
          <p className="text-xs font-medium text-ink-muted">Storage used</p>
          <p className="mt-1 font-display text-2xl font-bold text-ink">{formatBytes(totals.bytes)}</p>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Left Column */}
        <div className="min-w-0 space-y-6 lg:col-span-7">
          {/* Drag & Drop Upload Zone */}
          <section aria-labelledby="upload-zone-heading">
            <h2 id="upload-zone-heading" className="sr-only">
              Upload PDF files
            </h2>

            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative rounded-2xl border-2 border-dashed p-8 text-center transition-all sm:p-10 ${
                isDragging
                  ? 'border-brand bg-brand-soft/70'
                  : 'border-line-strong/70 bg-surface hover:border-brand/70 hover:bg-surface-subtle/70'
              }`}
            >
              <input
                ref={fileInputRef}
                id="pdf-file-input"
                type="file"
                accept="application/pdf,.pdf"
                multiple
                className="visually-hidden"
                onChange={(e) => {
                  handleFiles(e.target.files)
                  e.target.value = ''
                }}
              />

              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <IconUpload className="h-6 w-6" />
              </div>

              <p className="mt-4 font-display text-lg font-semibold text-ink">
                {isDragging ? 'Release to upload your PDFs' : 'Drag & drop your PDF files here'}
              </p>
              <p className="mt-1.5 text-sm text-ink-secondary">
                Supports single or multiple PDF documents up to 25 MB each.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-ink shadow-sm transition-colors hover:bg-brand-hover"
                >
                  <IconFileText className="h-4 w-4" />
                  Browse PDF files
                </button>
              </div>
              <p className="mt-3 font-mono text-[11px] text-ink-muted">
                .pdf &middot; Max 25 MB &middot; Indexed in MongoDB with Gemini embeddings
              </p>
            </div>

            {uploadErrors.length > 0 && (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-danger/30 bg-danger-soft p-3.5 text-sm text-danger"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    {uploadErrors.map((err, i) => (
                      <p key={`${err.name}-${i}`} className="flex items-center gap-2">
                        <IconAlertCircle className="h-4 w-4 shrink-0" />
                        <span>
                          <strong>{err.name}</strong>: {err.reason}
                        </span>
                      </p>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setUploadErrors([])}
                    className="cursor-pointer text-xs font-semibold underline"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Document Library */}
          <section
            aria-labelledby="library-heading"
            className="rounded-2xl border border-line bg-surface-elevated"
          >
            <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="library-heading" className="font-display text-base font-semibold text-ink">
                  Your documents
                </h2>
                <p className="text-xs text-ink-muted">Select a PDF to ask questions on the right.</p>
              </div>

              <div className="relative w-full sm:w-56">
                <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                <label htmlFor="doc-search" className="visually-hidden">
                  Filter uploaded documents
                </label>
                <input
                  id="doc-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter PDFs…"
                  className="form-input py-1.5 pl-10 pr-3 text-sm"
                />
              </div>
            </div>

            {docsLoading ? (
              <div className="px-6 py-12 text-center text-sm text-ink-muted">Loading documents…</div>
            ) : filteredDocs.length === 0 ? (
              <div className="px-6 py-12 text-center">
                <p className="text-sm font-medium text-ink">
                  {docs.length === 0 ? 'No PDFs uploaded yet' : 'No matching PDFs found'}
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  {docs.length === 0
                    ? 'Use the upload zone above to add your first document.'
                    : 'Try clearing the search filter.'}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {filteredDocs.map((doc) => {
                  const isSelected = activeDoc?.id === doc.id
                  const isBusy = doc.status === 'indexing'

                  return (
                    <li
                      key={doc.id}
                      className={`p-4 transition-colors ${
                        isSelected ? 'bg-brand-soft/45' : 'hover:bg-surface/80'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedDocId(doc.id)}
                          className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left"
                        >
                          <span
                            className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              isSelected
                                ? 'bg-brand text-brand-ink'
                                : 'bg-surface-subtle text-ink-secondary'
                            }`}
                          >
                            <IconFileText className="h-4 w-4" />
                          </span>

                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-ink">{doc.name}</p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] text-ink-muted">
                              <span>{formatBytes(doc.sizeBytes)}</span>
                              {!isBusy && (
                                <>
                                  <span aria-hidden="true">&middot;</span>
                                  <span>{doc.pages} pages</span>
                                  <span aria-hidden="true">&middot;</span>
                                  <span>{doc.chunks} chunks</span>
                                </>
                              )}
                              <span aria-hidden="true">&middot;</span>
                              <span>{formatRelativeDate(doc.uploadedAt)}</span>
                            </div>
                          </div>
                        </button>

                        <div className="flex shrink-0 items-center gap-2">
                          {doc.status === 'ready' ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-semibold text-success">
                              <IconCheckCircle className="h-3 w-3" />
                              Indexed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-warn-soft px-2.5 py-0.5 text-[11px] font-semibold text-warn">
                              Indexing…
                            </span>
                          )}

                          {!isBusy && (
                            <>
                              <button
                                type="button"
                                onClick={() => setViewerState({ doc, page: 1 })}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-brand-soft hover:text-brand"
                                aria-label={`Preview ${doc.name}`}
                                title="View PDF"
                              >
                                <IconEye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(doc.id)}
                                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-danger-soft hover:text-danger"
                                aria-label={`Remove ${doc.name}`}
                                title="Remove document"
                              >
                                <IconTrash className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {isBusy && (
                        <div className="mt-3 pl-12">
                          <label htmlFor={`progress-${doc.id}`} className="mb-1 block text-[11px] text-ink-muted">
                            Parsing PDF, creating embeddings &amp; saving to MongoDB…
                          </label>
                          <progress id={`progress-${doc.id}`} className="upload-progress" max={100} />
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: RAG Chat */}
        <aside className="flex h-[calc(100dvh-8rem)] min-h-[520px] min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface-elevated lg:sticky lg:top-20 lg:col-span-5 lg:h-[calc(100dvh-13rem)]">
          <div className="border-b border-line bg-surface px-4 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <IconSparkles className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-sm font-semibold text-ink">
                    {activeDoc ? activeDoc.name : 'RAG Chat'}
                  </h2>
                  <p className="text-[11px] text-ink-muted">
                    {activeDoc
                      ? activeDoc.status === 'ready'
                        ? `Ready · ${activeDoc.chunks} indexed chunks`
                        : 'Indexing document…'
                      : 'Select or upload a PDF to begin'}
                  </p>
                </div>
              </div>
              {activeDoc && activeDoc.status === 'ready' && (
                <button
                  type="button"
                  onClick={() => setViewerState({ doc: activeDoc, page: 1 })}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-ink transition-colors hover:border-brand/50 hover:bg-brand-soft hover:text-brand"
                >
                  <IconEye className="h-3.5 w-3.5" />
                  <span>View PDF</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {!activeDoc ? (
              <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                <p className="text-sm font-medium text-ink">No document selected</p>
                <p className="mt-1 max-w-xs text-xs text-ink-muted">
                  Upload a PDF on the left to start asking questions.
                </p>
              </div>
            ) : activeMessages.length === 0 ? (
              <div className="flex h-full flex-col justify-between gap-6 py-4">
                {activeDoc.summary && (
                  <div className="rounded-xl border border-line bg-surface p-4">
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Excerpt preview
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                      {activeDoc.summary}
                    </p>
                  </div>
                )}

                <div>
                  <p className="mb-2 text-xs font-medium text-ink-muted">Try asking:</p>
                  <div className="flex flex-col gap-2">
                    {SUGGESTIONS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={activeDoc.status !== 'ready' || sending}
                        onClick={() => sendQuestion(q)}
                        className="cursor-pointer rounded-xl border border-line bg-surface px-3.5 py-2.5 text-left text-xs font-medium text-ink transition-colors hover:border-brand/50 hover:bg-brand-soft/40 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              activeMessages.map((msg) => (
                <div key={msg.id} className={msg.role === 'user' ? 'flex justify-end' : 'flex gap-2.5'}>
                  {msg.role === 'assistant' && (
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <IconSparkles className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <div
                    className={
                      msg.role === 'user'
                        ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-3.5 py-2.5 text-sm text-brand-ink'
                        : 'max-w-[92%] space-y-2 rounded-2xl rounded-tl-sm border border-line bg-surface px-3.5 py-2.5 text-sm leading-relaxed text-ink'
                    }
                  >
                    {msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    ) : (
                      <ChatMessage text={msg.text} />
                    )}
                    {Array.isArray(msg.citations) && msg.citations.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {msg.citations.map((c, idx) => (
                          <button
                            key={`${msg.id}_c_${idx}`}
                            type="button"
                            onClick={() => setViewerState({ doc: activeDoc, page: c.page || 1 })}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-line bg-surface-elevated px-2 py-0.5 font-mono text-[11px] font-medium text-brand transition-colors hover:border-brand/50 hover:bg-brand-soft"
                            title={c.excerpt ? `${c.excerpt} (Click to open page ${c.page})` : `Open page ${c.page}`}
                          >
                            <IconQuote className="h-3 w-3" />
                            Page {c.page}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <IconSparkles className="h-4 w-4 animate-pulse text-brand" />
                <span>Searching PDF &amp; generating answer…</span>
              </div>
            )}

            {chatError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2 text-xs text-danger"
              >
                <IconAlertCircle className="h-4 w-4 shrink-0" />
                <span>{chatError}</span>
              </div>
            )}
          </div>

          <form onSubmit={handleChatSubmit} className="border-t border-line bg-surface p-3">
            <div className="flex items-center gap-2">
              <label htmlFor="rag-prompt-input" className="visually-hidden">
                Ask a question about the selected PDF
              </label>
              <input
                id="rag-prompt-input"
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                disabled={!activeDoc || activeDoc.status !== 'ready' || sending}
                placeholder={
                  !activeDoc
                    ? 'Upload a PDF first…'
                    : activeDoc.status !== 'ready'
                      ? 'Waiting for indexing…'
                      : 'Ask anything about this PDF…'
                }
                className="form-input flex-1 py-2 text-sm disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={!activeDoc || activeDoc.status !== 'ready' || sending || !prompt.trim()}
                className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-brand text-brand-ink transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Send question"
              >
                <IconSend className="h-4 w-4" />
              </button>
            </div>
          </form>
        </aside>
      </div>

      {viewerState && (
        <PdfViewerModal
          key={`${viewerState.doc.id}-${viewerState.page}`}
          doc={viewerState.doc}
          initialPage={viewerState.page}
          onClose={() => setViewerState(null)}
        />
      )}
    </div>
  )
}
