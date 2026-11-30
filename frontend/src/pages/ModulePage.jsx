import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import LessonSection from '../components/lesson/LessonSection'
import StatusMessage from '../components/StatusMessage'
import VariableVisualizer from '../components/visualizer/VariableVisualizer'
import { STATUS_BADGE, STATUS_LABELS } from '../data/learningStatus'
import { useApiResource, useDocumentTitle } from '../hooks/useApiResource'
import { getModule } from '../services/api'
import PageHeader from './PageHeader'
import './pages.css'

/** A complete learning module: objectives, visualizer, lesson sections and a link to the quiz. */
function ModulePage({ slug }) {
  const fetchModule = useCallback(() => getModule(slug), [slug])
  const { status, data: module, error, reload } = useApiResource(fetchModule)
  useDocumentTitle(module?.title || 'Module')

  if (status !== 'ready') {
    return (
      <div className="container section">
        <p>
          <Link to="/learn">← All modules</Link>
        </p>
        <StatusMessage
          status={status}
          error={error}
          onRetry={error?.status === 404 ? null : reload}
          loadingText="Loading lesson…"
        />
      </div>
    )
  }

  const progressStatus = module.progress.status
  return (
    <>
      <PageHeader eyebrow="Learning module" title={module.title}>
        <p>{module.description}</p>
        <p className="page-header__badges">
          <span className="badge badge--info">{module.difficulty}</span>
          <span className={`badge ${STATUS_BADGE[progressStatus]}`}>{STATUS_LABELS[progressStatus]}</span>
          <span className="badge badge--muted">
            {module.sections.length} sections · {module.question_count} quiz questions
          </span>
        </p>
      </PageHeader>

      <div className="container module-layout">
        <nav className="module-toc" aria-label="Lesson contents">
          <h2 className="module-toc__title">Contents</h2>
          <ol>
            <li>
              <a href="#objectives">Learning objectives</a>
            </li>
            <li>
              <a href="#visualizer">Interactive visualizer</a>
            </li>
            {module.sections.map((section) => (
              <li key={section.slug}>
                <a href={`#${section.slug}`}>{section.title}</a>
              </li>
            ))}
            <li>
              <a href="#assessment">Assessment</a>
            </li>
          </ol>
        </nav>

        <div className="module-content">
          <section id="objectives" className="lesson-intro" aria-labelledby="objectives-title">
            <h2 id="objectives-title">Learning objectives</h2>
            <p>By the end of this module you will be able to:</p>
            <ul>
              {module.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </section>

          {module.visualizer && (
            <section id="visualizer" aria-labelledby="visualizer-intro">
              <h2 id="visualizer-intro">Interactive visualizer</h2>
              <p>
                Step through the program one statement at a time. Watch each variable being created
                as a labelled storage box, and see what happens to the box when a value is
                reassigned.
              </p>
              <VariableVisualizer
                program={module.visualizer}
                title={module.visualizer.title}
                filename="variables.cpp"
              />
            </section>
          )}

          {module.sections.map((section, index) => (
            <LessonSection key={section.slug} number={index + 1} {...section} />
          ))}

          <section id="assessment" className="lesson-section" aria-labelledby="assessment-title">
            <h2 id="assessment-title">Assessment</h2>
            <p>
              Test your understanding with {module.question_count} questions: multiple choice,
              predict the output and identify the data type. You get your score and an explanation
              for every answer when you submit.
            </p>
            <Link to={`/practice/${module.slug}`} className="button button--primary">
              Start the {module.title} quiz
            </Link>
          </section>
        </div>
      </div>
    </>
  )
}

export default ModulePage
