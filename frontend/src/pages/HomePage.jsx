import BackendStatus from '../components/BackendStatus'
import FeaturesSection from '../components/FeaturesSection'
import Hero from '../components/Hero'
import ModulesSection from '../components/ModulesSection'
import { useDocumentTitle } from '../hooks/useApiResource'

function HomePage() {
  useDocumentTitle(null)
  return (
    <>
      <Hero />
      <ModulesSection />
      <FeaturesSection />
      <BackendStatus />
    </>
  )
}

export default HomePage
