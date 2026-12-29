import { RouterProvider, useRouter } from './context/RouterContext'
import { AuthProvider } from './context/AuthContext'
import { DocumentsProvider } from './context/DocumentsContext'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { SignupPage } from './pages/SignupPage'
import { UploadPage } from './pages/UploadPage'

function AppShell() {
  const { path } = useRouter()

  let page = <LandingPage />
  if (path === '/login') page = <LoginPage />
  else if (path === '/signup') page = <SignupPage />
  else if (path === '/upload') page = <UploadPage />

  const showFooter = path === '/'

  return (
    <div className="flex min-h-dvh flex-col bg-canvas text-ink">
      <a
        href="#main-content"
        className="visually-hidden rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-brand-ink focus:fixed focus:left-4 focus:top-4 focus:z-50"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        {page}
      </main>
      {showFooter && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <DocumentsProvider>
          <AppShell />
        </DocumentsProvider>
      </AuthProvider>
    </RouterProvider>
  )
}
