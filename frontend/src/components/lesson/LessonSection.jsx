import CodeBlock from '../CodeBlock'
import VariableVisualizer from '../visualizer/VariableVisualizer'
import PracticeQuestion from './PracticeQuestion'
import './Lesson.css'

/** One lesson concept: explanation, syntax, example, visual demonstration and practice. */
function LessonSection({ number, slug, title, explanation, syntax, example, visual, practice }) {
  const headingId = `${slug}-title`
  return (
    <section id={slug} className="lesson-section" aria-labelledby={headingId}>
      <p className="eyebrow">Section {number}</p>
      <h2 id={headingId}>{title}</h2>
      {explanation.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}

      <h3>Syntax</h3>
      <pre className="syntax">
        <code>{syntax}</code>
      </pre>

      <h3>Example</h3>
      <CodeBlock code={example.code} filename={`${slug}.cpp`} />
      {example.output && (
        <div className="program-output">
          <h4>Output</h4>
          <pre>{example.output}</pre>
        </div>
      )}

      <h3>How the example works</h3>
      {example.explanation.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}

      <VariableVisualizer program={visual} title={`Visual demonstration: ${title}`} filename={`${slug}-trace.cpp`} />

      <PracticeQuestion {...practice} />
    </section>
  )
}

export default LessonSection
