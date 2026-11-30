import { Link } from 'react-router-dom'
import StatusMessage from '../components/StatusMessage'
import { STATUS_BADGE, STATUS_LABELS } from '../data/learningStatus'
import { useApiResource, useDocumentTitle } from '../hooks/useApiResource'
import { getProgress } from '../services/api'
import PageHeader from './PageHeader'
import './pages.css'

function formatDate(value) {
  if (!value) return '—'
  // SQLite stores UTC as "YYYY-MM-DD HH:MM:SS".
  const date = new Date(`${value.replace(' ', 'T')}Z`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

function ProgressPage() {
  useDocumentTitle('Progress')
  const { status, data, error, reload } = useApiResource(getProgress)

  return (
    <>
      <PageHeader eyebrow="Your learning" title="Progress">
        <p>
          Progress is based on your saved quiz results. A module counts as completed once you score
          at least {data?.pass_percentage ?? 70}% on its quiz.
        </p>
        <p className="page-header__note">
          Results are stored in this computer&apos;s CodeAble database. Learner accounts and lesson
          reading progress are not tracked yet.
        </p>
      </PageHeader>
      <section className="section section--tight">
        <div className="container">
          {status !== 'ready' ? (
            <StatusMessage status={status} error={error} onRetry={reload} loadingText="Loading progress…" />
          ) : (
            <>
              <h2>Modules</h2>
              <div className="table-wrapper">
                <table className="data-table">
                  <caption className="visually-hidden">Status and best quiz score for each module</caption>
                  <thead>
                    <tr>
                      <th scope="col">Module</th>
                      <th scope="col">Status</th>
                      <th scope="col">Quiz attempts</th>
                      <th scope="col">Best score</th>
                      <th scope="col">Last attempt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.modules.map((module) => (
                      <tr key={module.slug}>
                        <th scope="row">{module.title}</th>
                        <td>
                          <span className={`badge ${STATUS_BADGE[module.status]}`}>{STATUS_LABELS[module.status]}</span>
                        </td>
                        <td>{module.status === 'coming_soon' ? '—' : module.attempts}</td>
                        <td>{module.best_percentage === null ? '—' : `${module.best_percentage}%`}</td>
                        <td>{formatDate(module.last_attempt_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h2>Recent quiz attempts</h2>
              {data.recent_attempts.length === 0 ? (
                <p className="muted-note">
                  You have not taken a quiz yet. <Link to="/practice">Go to Practice</Link> to start
                  one.
                </p>
              ) : (
                <div className="table-wrapper">
                  <table className="data-table">
                    <caption className="visually-hidden">Your most recent quiz attempts</caption>
                    <thead>
                      <tr>
                        <th scope="col">Module</th>
                        <th scope="col">Score</th>
                        <th scope="col">Submitted</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.recent_attempts.map((attempt) => (
                        <tr key={attempt.id}>
                          <th scope="row">{attempt.module_title}</th>
                          <td>
                            {attempt.score} / {attempt.total} ({attempt.percentage}%)
                          </td>
                          <td>{formatDate(attempt.submitted_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  )
}

export default ProgressPage
