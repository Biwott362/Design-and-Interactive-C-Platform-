import { Link } from 'react-router-dom'
import StatusMessage from '../components/StatusMessage'
import { STATUS_BADGE, STATUS_LABELS } from '../data/learningStatus'
import { useApiResource, useDocumentTitle } from '../hooks/useApiResource'
import { getModules } from '../services/api'
import PageHeader from './PageHeader'
import './pages.css'

function PracticePage() {
  useDocumentTitle('Practice')
  const { status, data, error, reload } = useApiResource(getModules)
  const withQuiz = (data?.modules || []).filter((module) => module.available && module.question_count > 0)

  return (
    <>
      <PageHeader eyebrow="Practice" title="Exercises and quizzes">
        <p>Check your understanding with short quizzes. Every answer comes with an explanation.</p>
      </PageHeader>
      <section className="section section--tight" aria-label="Available quizzes">
        <div className="container">
          {status !== 'ready' ? (
            <StatusMessage status={status} error={error} onRetry={reload} loadingText="Loading quizzes…" />
          ) : (
            <>
              <ul className="practice-list">
                {withQuiz.map((module) => (
                  <li key={module.slug} className="practice-list__item">
                    <div>
                      <h2>{module.title} quiz</h2>
                      <p>
                        {module.question_count} questions ·{' '}
                        <span className={`badge ${STATUS_BADGE[module.progress.status]}`}>
                          {STATUS_LABELS[module.progress.status]}
                        </span>
                        {module.progress.best_percentage !== null &&
                          ` · Best score ${module.progress.best_percentage}%`}
                      </p>
                    </div>
                    <Link to={`/practice/${module.slug}`} className="button button--primary">
                      {module.progress.attempts ? 'Retake quiz' : 'Start quiz'}
                      <span className="visually-hidden">: {module.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="muted-note">
                Quizzes for the other modules will appear here as each module is built.
              </p>
            </>
          )}
        </div>
      </section>
    </>
  )
}

export default PracticePage
