import ModuleCard from '../components/ModuleCard'
import StatusMessage from '../components/StatusMessage'
import { useApiResource, useDocumentTitle } from '../hooks/useApiResource'
import { getModules } from '../services/api'
import PageHeader from './PageHeader'
import './pages.css'

function LearnPage() {
  useDocumentTitle('Learn C++')
  const { status, data, error, reload } = useApiResource(getModules)
  const modules = data?.modules || []
  const availableCount = modules.filter((module) => module.available).length

  return (
    <>
      <PageHeader eyebrow="Learning dashboard" title="Learn C++">
        <p>
          Work through the modules in order. Each one combines explanations, worked examples, an
          interactive visualizer and a short assessment.
        </p>
        {status === 'ready' && (
          <p className="page-header__note">
            {availableCount} of {modules.length} modules are available. The others are still being
            built.
          </p>
        )}
      </PageHeader>
      <section className="section section--tight" aria-label="Learning modules">
        <div className="container">
          {status === 'ready' ? (
            <div className="card-grid">
              {modules.map((module) => (
                <ModuleCard key={module.slug} {...module} status={module.progress.status} />
              ))}
            </div>
          ) : (
            <StatusMessage status={status} error={error} onRetry={reload} loadingText="Loading modules…" />
          )}
        </div>
      </section>
    </>
  )
}

export default LearnPage
