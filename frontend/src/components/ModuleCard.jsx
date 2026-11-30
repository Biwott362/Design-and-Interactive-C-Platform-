import './ModuleCard.css'

function ModuleCard({ title, description, icon, available }) {
  return (
    <article className="module-card">
      <div className="module-card__icon" aria-hidden="true">
        {icon}
      </div>
      <h3 className="module-card__title">{title}</h3>
      <p className="module-card__description">{description}</p>
      <span className={`badge ${available ? 'badge--success' : 'badge--muted'}`}>
        {available ? 'Available' : 'Coming soon'}
      </span>
    </article>
  )
}

export default ModuleCard
