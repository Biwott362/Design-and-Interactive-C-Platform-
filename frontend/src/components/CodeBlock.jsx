import './CodePreview.css'

/**
 * Read-only C++ code listing with line numbers, reusing the landing-page code styles.
 * `activeLine` (1-based) highlights the statement currently being traced.
 */
function CodeBlock({ code, activeLine = null, filename = 'main.cpp', caption, label }) {
  const lines = Array.isArray(code) ? code : code.split('\n')
  return (
    <figure className="code-preview code-block" aria-label={label || `C++ code: ${filename}`}>
      <div className="code-preview__bar" aria-hidden="true">
        <span className="dot dot--red" />
        <span className="dot dot--yellow" />
        <span className="dot dot--green" />
        <span className="code-preview__file">{filename}</span>
      </div>
      <pre className="code-preview__code">
        <code>
          {lines.map((line, index) => {
            const lineNumber = index + 1
            const isActive = lineNumber === activeLine
            return (
              <span key={lineNumber} className={`code-line${isActive ? ' code-line--active' : ''}`}>
                <span className="code-line__number" aria-hidden="true">
                  {lineNumber}
                </span>
                {line || ' '}
                {isActive && <span className="visually-hidden"> (current line {lineNumber})</span>}
              </span>
            )
          })}
        </code>
      </pre>
      {caption && <figcaption className="code-preview__caption">{caption}</figcaption>}
    </figure>
  )
}

export default CodeBlock
