import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { apiFetch } from '../utils/api'
import { useAuth } from './AuthContext'

const DocumentsContext = createContext(null)

// eslint-disable-next-line react-refresh/only-export-components
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

// eslint-disable-next-line react-refresh/only-export-components
export function formatRelativeDate(iso) {
  if (!iso) return 'Just now'
  const date = new Date(iso)
  const diffMs = Date.now() - date.getTime()
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function DocumentsProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [docsState, setDocsState] = useState([])
  const [loadedAuth, setLoadedAuth] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const docs = isAuthenticated ? docsState : []
  const loading = isAuthenticated && !loadedAuth

  useEffect(() => {
    if (!isAuthenticated) return

    let active = true
    apiFetch('/documents')
      .then((data) => {
        if (active) setDocsState(data.documents || [])
      })
      .catch((err) => {
        console.error('Failed to load documents:', err.message)
      })
      .finally(() => {
        if (active) setLoadedAuth(true)
      })

    return () => {
      active = false
    }
  }, [isAuthenticated])

  const uploadFiles = useCallback(async (fileList) => {
    const rejected = []
    const files = Array.from(fileList)

    for (const file of files) {
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')
      if (!isPdf) {
        rejected.push({ name: file.name, reason: 'Only PDF files are supported.' })
        continue
      }
      if (file.size > 25 * 1024 * 1024) {
        rejected.push({ name: file.name, reason: 'Exceeds 25 MB limit.' })
        continue
      }

      const tempId = `temp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`
      setDocsState((prev) => [
        {
          id: tempId,
          name: file.name,
          sizeBytes: file.size,
          pages: 0,
          chunks: 0,
          status: 'indexing',
          uploadedAt: new Date().toISOString(),
          summary: '',
        },
        ...prev,
      ])

      try {
        const formData = new FormData()
        formData.append('file', file)
        const data = await apiFetch('/documents/upload', {
          method: 'POST',
          body: formData,
        })

        setDocsState((prev) => prev.map((d) => (d.id === tempId ? data.document : d)))
        setAnnouncement(`${file.name} finished indexing and is ready to query.`)
      } catch (err) {
        setDocsState((prev) => prev.filter((d) => d.id !== tempId))
        rejected.push({ name: file.name, reason: err.message || 'Upload failed.' })
      }
    }

    return { rejected }
  }, [])

  const deleteDoc = useCallback(async (id) => {
    await apiFetch(`/documents/${id}`, { method: 'DELETE' })
    setDocsState((prev) => {
      const target = prev.find((d) => d.id === id)
      if (target) setAnnouncement(`Removed ${target.name}.`)
      return prev.filter((d) => d.id !== id)
    })
  }, [])

  return (
    <DocumentsContext.Provider value={{ docs, loading, uploadFiles, deleteDoc, announcement }}>
      {children}
    </DocumentsContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDocuments() {
  const ctx = useContext(DocumentsContext)
  if (!ctx) throw new Error('useDocuments must be used inside DocumentsProvider')
  return ctx
}
