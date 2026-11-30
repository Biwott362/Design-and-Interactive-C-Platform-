import BackendStatus from './components/BackendStatus'
import FeaturesSection from './components/FeaturesSection'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import ModulesSection from './components/ModulesSection'

function App() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <ModulesSection />
        <FeaturesSection />
        <BackendStatus />
      </main>
      <Footer />
    </>
  )
}

export default App
