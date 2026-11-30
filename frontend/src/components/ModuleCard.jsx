import { Link } from 'react-router-dom'
import { START_LABELS, STATUS_BADGE, STATUS_LABELS } from '../data/learningStatus'
import './ModuleCard.css'

/**
 * Module summary card. The landing page passes the basic fields; the Learn C++
 * dashboard also passes difficulty, objectives and the learner's status.
 */
function ModuleCard({ slug, title, description, icon, available, difficulty, objectives, status, to }) {
  const detailed = Boolean(objectives)
  const target = to || (detailed && available ? `/learn/${slug}` : null)
  const titleId = `module-${slug}-title`

  return (
    <article className="module-card" aria-labelledby={titleId}>
      <div className="module-card__icon" aria-hidden="true">
        {icon}
      </div>
      <h3 id={titleId} className="module-card__title">
        {title}
      </h3>
      <p className="module-card__description">{description}</p>

      {detailed ? (
        <>
          <dl className="module-card__meta">
            <div>
              <dt>Difficulty</dt>
              <dd>
                <span className="badge badge--info">{difficulty}</span>
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>
                <span className={`badge ${STATUS_BADGE[status]}`}>{STATUS_LABELS[status]}</span>
              </dd>
            </div>
          </dl>
          <h4 className="module-card__subtitle">Learning objectives</h4>
          <ul className="module-card__objectives">
            {objectives.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </>
      ) : (
        <span className={`badge ${available ? 'badge--success' : 'badge--muted'}`}>
          {available ? 'Available' : 'Coming soon'}
        </span>
      )}

      {target ? (
        <Link to={target} className="button button--primary module-card__action">
          {START_LABELS[status] || 'Start learning'}
          <span className="visually-hidden">: {title}</span>
        </Link>
      ) : (
        detailed && (
          <span className="button button--secondary module-card__action" aria-disabled="true">
            Coming soon<span className="visually-hidden">: {title} is not available yet</span>
          </span>
        )
      )}
    </article>
  )
}

export default ModuleCard
