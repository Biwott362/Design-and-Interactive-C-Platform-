import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation, useParams } from 'react-router-dom'
import Footer from './components/Footer'
import Header from './components/Header'
import AccessibilityPage from './pages/AccessibilityPage'
import HomePage from './pages/HomePage'
import LearnPage from './pages/LearnPage'
import ModulePage from './pages/ModulePage'
import NotFoundPage from './pages/NotFoundPage'
import PracticePage from './pages/PracticePage'
import ProgressPage from './pages/ProgressPage'
import QuizPage from './pages/QuizPage'

/** On navigation, start at the top and move focus to the new page for keyboard and screen-reader users. */
function FocusOnRouteChange() {
  const { pathname } = useLocation()
  const isFirstRender = useRef(true)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    window.scrollTo(0, 0)
    document.getElementById('main-content')?.focus()
  }, [pathname])
  return null
}

// key={slug} gives each module a fresh page state when switching between modules.
function ModuleRoute() {
  const { slug } = useParams()
  return <ModulePage key={slug} slug={slug} />
}

function QuizRoute() {
  const { slug } = useParams()
  return <QuizPage key={slug} slug={slug} />
}

function App() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <FocusOnRouteChange />
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/learn/:slug" element={<ModuleRoute />} />
          <Route path="/practice" element={<PracticePage />} />
          <Route path="/practice/:slug" element={<QuizRoute />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/accessibility" element={<AccessibilityPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default App
