import { useEffect, useState, useRef } from 'react'
import { API_URL, getToken } from '../utils/api'
import { IconAlertCircle, IconClose, IconFileText } from './Icons'

export function PdfViewerModal({ doc, initialPage = 1, onClose }) {
  const dialogRef = useRef(null)
  const [blobUrl, setBlobUrl] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
  }, [])

  useEffect(() => {
    if (!doc) return

    let active = true
    let objectUrl = null
    const controller = new AbortController()

    fetch(`${API_URL}/documents/${doc.id}/file`, {
      headers: {
        Authorization: `Bearer ${getToken() || ''}`,
      },
      signal: controller.signal,
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.message || 'Unable to load PDF preview')
        }
        return res.blob()
      })
      .then((blob) => {
        if (!active) return
        objectUrl = URL.createObjectURL(blob)
        setBlobUrl(objectUrl)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        if (active) setError(err.message || 'Unable to load PDF preview')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl)
      }
    }
  }, [doc])

  const iframeSrc = blobUrl ? `${blobUrl}#page=${Math.max(1, initialPage)}` : null

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      aria-labelledby="pdf-viewer-title"
      className="m-auto h-[90dvh] w-[95vw] max-w-5xl overflow-hidden rounded-2xl border border-line bg-surface-elevated p-0 text-ink shadow-2xl backdrop:bg-slate-950/65 backdrop:backdrop-blur-xs"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
              <IconFileText className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <h2 id="pdf-viewer-title" className="truncate font-display text-sm font-semibold text-ink">
                {doc?.name}
              </h2>
              <p className="font-mono text-[11px] text-ink-muted">
                {doc?.pages ? `${doc.pages} pages` : 'PDF preview'}
                {initialPage > 1 ? ` · Opening page ${initialPage}` : ''}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {blobUrl && (
              <>
                <a
                  href={iframeSrc}
                  target="_blank"
                  rel="noreferrer"
                  className="hidden rounded-lg border border-line bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-subtle sm:inline-flex"
                >
                  Open tab
                </a>
                <a
                  href={blobUrl}
                  download={doc?.name || 'document.pdf'}
                  className="hidden rounded-lg border border-line bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-subtle sm:inline-flex"
                >
                  Download
                </a>
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-elevated text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
              aria-label="Close PDF viewer"
            >
              <IconClose className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="relative flex-1 bg-surface-subtle">
          {loading && (
            <div className="flex h-full items-center justify-center text-sm text-ink-muted">
              Loading PDF…
            </div>
          )}

          {!loading && error && (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-danger-soft text-danger">
                <IconAlertCircle className="h-5 w-5" />
              </span>
              <p className="text-sm font-medium text-ink">Could not display PDF</p>
              <p className="max-w-md text-xs text-ink-secondary">{error}</p>
            </div>
          )}

          {!loading && !error && iframeSrc && (
            <iframe
              key={iframeSrc}
              src={iframeSrc}
              title={doc?.name || 'PDF Preview'}
              className="h-full w-full border-0"
            />
          )}
        </div>
      </div>
    </dialog>
  )
}
