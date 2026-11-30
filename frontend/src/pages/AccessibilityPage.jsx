import { useDocumentTitle } from '../hooks/useApiResource'
import PageHeader from './PageHeader'
import './pages.css'

const BUILT_IN = [
  'Keyboard navigation with visible focus outlines and a "Skip to main content" link',
  'Labelled controls, headings and landmarks for screen readers',
  'Live announcements when the visualizer step, quiz feedback or system status changes',
  'Animations are turned off when your operating system asks for reduced motion',
  'Responsive layout that works when zoomed in and on small screens',
]

const PLANNED = [
  'Adjustable text size',
  'High-contrast colour theme',
  'Dyslexia-friendly font option',
  'Read lesson explanations aloud with browser text-to-speech',
  'Reduced-motion switch inside CodeAble',
]

function AccessibilityPage() {
  useDocumentTitle('Accessibility settings')
  return (
    <>
      <PageHeader eyebrow="Accessibility" title="Accessibility settings">
        <p>
          CodeAble is designed to support learners with different needs. Personal settings are
          not available yet; they are planned for a later stage of the project.
        </p>
      </PageHeader>
      <section className="section section--tight">
        <div className="container two-column">
          <div className="info-card">
            <h2>Already built in</h2>
            <ul>
              {BUILT_IN.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="info-card">
            <h2>
              Planned settings <span className="badge badge--muted">Coming soon</span>
            </h2>
            <ul>
              {PLANNED.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}

export default AccessibilityPage
