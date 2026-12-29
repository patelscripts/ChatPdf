import { useEffect } from 'react'
import { IconMoon, IconSun } from './Icons'

const META_SELECTOR = 'meta[name="color-scheme"]'

function applyMetaScheme(value) {
  const meta = document.querySelector(META_SELECTOR)
  if (meta) {
    meta.setAttribute('content', value || 'light dark')
  }
}

function getSystemScheme() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeToggle({ className = '' }) {
  useEffect(() => {
    const syncFromStorage = (e) => {
      if (e.key === 'color-scheme') {
        applyMetaScheme(e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : 'light dark')
      }
    }
    window.addEventListener('storage', syncFromStorage)
    return () => window.removeEventListener('storage', syncFromStorage)
  }, [])

  const handleToggle = () => {
    let stored
    try {
      stored = localStorage.getItem('color-scheme')
    } catch {
      stored = null
    }

    const systemScheme = getSystemScheme()
    const currentRendered = stored === 'light' || stored === 'dark' ? stored : systemScheme
    const targetScheme = currentRendered === 'dark' ? 'light' : 'dark'

    const nextStored = targetScheme === systemScheme ? null : targetScheme

    try {
      if (nextStored === null) localStorage.removeItem('color-scheme')
      else localStorage.setItem('color-scheme', nextStored)
    } catch {
      // Still apply theme even when storage is blocked
    }

    applyMetaScheme(nextStored ?? 'light dark')
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`theme-toggle inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-elevated text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-subtle hover:text-ink ${className}`}
      title="Toggle light and dark theme"
    >
      <span className="icon-to-dark items-center justify-center">
        <IconMoon className="h-4 w-4" />
        <span className="visually-hidden">Switch to dark theme</span>
      </span>
      <span className="icon-to-light items-center justify-center">
        <IconSun className="h-4 w-4" />
        <span className="visually-hidden">Switch to light theme</span>
      </span>
    </button>
  )
}
