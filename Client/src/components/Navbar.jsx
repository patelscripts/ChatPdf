import { useState } from 'react'
import { Link, useRouter } from '../context/RouterContext'
import { useAuth } from '../context/AuthContext'
import { ThemeToggle } from './ThemeToggle'
import { IconLogo, IconMenu, IconClose, IconLogOut, IconUpload } from './Icons'

export function Navbar() {
  const { path, navigate } = useRouter()
  const { user, isAuthenticated, logout } = useAuth()
  const [menuState, setMenuState] = useState({ open: false, path })

  const menuOpen = menuState.open && menuState.path === path
  const setMenuOpen = (next) => {
    setMenuState((prev) => {
      const currentOpen = prev.open && prev.path === path
      const value = typeof next === 'function' ? next(currentOpen) : next
      return { open: value, path }
    })
  }

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    navigate('/')
  }

  const handleHashNav = (e, hashId) => {
    e.preventDefault()
    setMenuOpen(false)
    if (path !== '/') {
      navigate(`/#${hashId}`)
      return
    }
    const el = document.getElementById(hashId)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((n) => n[0].toUpperCase())
        .join('')
    : 'U'

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-ink no-underline transition-opacity hover:opacity-85"
        >
          <IconLogo className="h-7 w-7 text-brand" />
          <span className="font-display text-lg font-bold tracking-tight">
            Talk<span className="text-brand">Pdf</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <a
            href="/#features"
            onClick={(e) => handleHashNav(e, 'features')}
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
          >
            Features
          </a>
          <a
            href="/#how-it-works"
            onClick={(e) => handleHashNav(e, 'how-it-works')}
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
          >
            How it works
          </a>
          <a
            href="/#pricing"
            onClick={(e) => handleHashNav(e, 'pricing')}
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
          >
            Pricing
          </a>
          <Link
            to="/upload"
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              path === '/upload'
                ? 'bg-brand-soft text-brand'
                : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
            }`}
          >
            Upload PDF
          </Link>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <ThemeToggle />
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/upload"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-hover"
              >
                <IconUpload className="h-4 w-4" />
                Workspace
              </Link>
              <div className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand">
                  {userInitials}
                </span>
                <span className="max-w-28 truncate text-sm font-medium text-ink">{user.name}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="ml-1 inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:bg-danger-soft hover:text-danger"
                  title="Sign out"
                >
                  <IconLogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-ink shadow-sm transition-colors hover:bg-brand-hover"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-elevated text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {menuOpen ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div id="mobile-nav" className="border-t border-line bg-canvas px-4 pb-5 pt-3 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col gap-1">
            <a
              href="/#features"
              onClick={(e) => handleHashNav(e, 'features')}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink"
            >
              Features
            </a>
            <a
              href="/#how-it-works"
              onClick={(e) => handleHashNav(e, 'how-it-works')}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink"
            >
              How it works
            </a>
            <a
              href="/#pricing"
              onClick={(e) => handleHashNav(e, 'pricing')}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-surface-subtle hover:text-ink"
            >
              Pricing
            </a>
            <Link
              to="/upload"
              className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                path === '/upload'
                  ? 'bg-brand-soft text-brand'
                  : 'text-ink-secondary hover:bg-surface-subtle hover:text-ink'
              }`}
            >
              Upload PDF
            </Link>
          </nav>

          <div className="mt-4 border-t border-line pt-4">
            {isAuthenticated ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 px-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">
                    {userInitials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-ink-muted">{user.email}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-medium text-danger transition-colors hover:bg-danger-soft"
                >
                  <IconLogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-lg border border-line bg-surface-elevated px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
                >
                  Log in
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center justify-center rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-brand-ink transition-colors hover:bg-brand-hover"
                >
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
