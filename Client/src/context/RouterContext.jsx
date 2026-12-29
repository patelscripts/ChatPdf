import { useState, useEffect, useCallback, createContext, useContext } from 'react'

const RouterContext = createContext(null)

function getNormalizedPath() {
  const path = window.location.pathname || '/'
  if (path.length > 1 && path.endsWith('/')) {
    return path.slice(0, -1)
  }
  return path
}

export function RouterProvider({ children }) {
  const [path, setPath] = useState(getNormalizedPath)

  useEffect(() => {
    const handlePopState = () => {
      setPath(getNormalizedPath())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to, options = {}) => {
    const [pathname, hash] = to.split('#')
    const targetPath = pathname || '/'

    if (options.replace) {
      window.history.replaceState({}, '', to)
    } else if (window.location.pathname !== targetPath || window.location.hash !== (hash ? `#${hash}` : '')) {
      window.history.pushState({}, '', to)
    }

    setPath(targetPath)

    if (hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hash)
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' })
        }
      })
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
  }, [])

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRouter() {
  const ctx = useContext(RouterContext)
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider')
  return ctx
}

export function Link({ to, children, className, onClick, ...props }) {
  const { navigate } = useRouter()

  const handleClick = (e) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey
    ) {
      return
    }
    e.preventDefault()
    if (onClick) onClick(e)
    navigate(to)
  }

  return (
    <a href={to} className={className} onClick={handleClick} {...props}>
      {children}
    </a>
  )
}
