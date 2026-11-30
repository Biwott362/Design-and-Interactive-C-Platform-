import { useId, useMemo, useState } from 'react'
import CodeBlock from '../CodeBlock'
import { buildFrames, TYPE_INFO } from '../../visualizer/variableTrace'
import './VariableVisualizer.css'

/**
 * Interactive, step-by-step view of how variables are created and changed.
 * All state comes from the tracing engine; this component only renders a frame.
 */
function VariableVisualizer({ program, title = 'Visual demonstration', headingLevel = 3, filename }) {
  const frames = useMemo(() => buildFrames(program), [program])
  const [index, setIndex] = useState(0)
  const headingId = useId()
  const Heading = `h${headingLevel}`
  const SubHeading = `h${Math.min(headingLevel + 1, 6)}`

  const frame = frames[index]
  const lastIndex = frames.length - 1
  const hasOutput = program.steps.some((step) => step.action === 'output')

  // aria-disabled (instead of disabled) keeps keyboard focus on the button at either end.
  const go = (target) => setIndex(Math.max(0, Math.min(lastIndex, target)))

  return (
    <section className="visualizer" aria-labelledby={headingId}>
      <div className="visualizer__header">
        <Heading id={headingId} className="visualizer__title">
          {title}
        </Heading>
        <p className="visualizer__counter">
          Step {index} of {lastIndex}
        </p>
      </div>

      <div className="visualizer__grid">
        <CodeBlock
          code={program.code}
          activeLine={frame.line}
          filename={filename || 'trace.cpp'}
          caption={frame.line ? `Executing line ${frame.line}` : 'Not started'}
        />

        <div className="visualizer__state">
          <SubHeading className="visualizer__panel-title">Memory</SubHeading>
          {frame.variables.length === 0 ? (
            <p className="visualizer__empty">No variables have been created yet.</p>
          ) : (
            <ul className="memory" aria-label="Variables in memory">
              {frame.variables.map((variable) => (
                <MemoryBox key={variable.name} variable={variable} />
              ))}
            </ul>
          )}

          {hasOutput && (
            <>
              <SubHeading className="visualizer__panel-title">Console output</SubHeading>
              <pre className="visualizer__console" aria-label="Console output">
                {frame.output.length ? frame.output.join('\n') : ' '}
              </pre>
            </>
          )}
        </div>
      </div>

      <p className="visualizer__explanation" aria-live="polite">
        <strong>{index === 0 ? 'Start: ' : `Step ${index}: `}</strong>
        {frame.explanation}
      </p>

      <div className="visualizer__controls" role="group" aria-label={`${title} controls`}>
        <button
          type="button"
          className="button button--secondary"
          aria-disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          ← Previous step
        </button>
        <button
          type="button"
          className="button button--primary"
          aria-disabled={index === lastIndex}
          onClick={() => go(index + 1)}
        >
          Next step →
        </button>
        <button
          type="button"
          className="button button--secondary"
          aria-disabled={index === 0}
          onClick={() => go(0)}
        >
          Reset
        </button>
      </div>
    </section>
  )
}

function MemoryBox({ variable }) {
  const { name, type, value, previousValue, status } = variable
  const info = TYPE_INFO[type]
  const statusText = status === 'created' ? 'New' : status === 'updated' ? 'Updated' : null
  return (
    <li className={`memory__box memory__box--${status}`}>
      <div className="memory__label">
        <span className="memory__name">{name}</span>
        <span className="memory__type">{type}</span>
      </div>
      <div className="memory__value">
        {value === null ? (
          <span title="Indeterminate value">
            ?<span className="visually-hidden"> (no value assigned yet)</span>
          </span>
        ) : (
          value
        )}
      </div>
      <div className="memory__meta">
        <span>{info.size}</span>
        {statusText && <span className="memory__status">{statusText}</span>}
      </div>
      {status === 'updated' && (
        <p className="memory__previous">
          was <s>{previousValue ?? '?'}</s>
        </p>
      )}
    </li>
  )
}

export default VariableVisualizer
