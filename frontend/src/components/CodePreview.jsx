import './CodePreview.css'

// A static, valid C++ sample used purely as an illustration on the landing page.
const SAMPLE_LINES = [
  '#include <iostream>',
  'using namespace std;',
  '',
  'int main() {',
  '    int total = 0;',
  '    for (int i = 1; i <= 3; i++) {',
  '        total += i;',
  '    }',
  '    cout << "Total: " << total << endl;',
  '    return 0;',
  '}',
]

const HIGHLIGHTED_LINE = 7

function CodePreview() {
  return (
    <figure className="code-preview" aria-label="Example C++ program with a traced line">
      <div className="code-preview__bar" aria-hidden="true">
        <span className="dot dot--red" />
        <span className="dot dot--yellow" />
        <span className="dot dot--green" />
        <span className="code-preview__file">sum.cpp</span>
      </div>
      <pre className="code-preview__code">
        <code>
          {SAMPLE_LINES.map((line, index) => {
            const lineNumber = index + 1
            const isActive = lineNumber === HIGHLIGHTED_LINE
            return (
              <span
                key={lineNumber}
                className={`code-line${isActive ? ' code-line--active' : ''}`}
              >
                <span className="code-line__number" aria-hidden="true">
                  {lineNumber}
                </span>
                {line || ' '}
              </span>
            )
          })}
        </code>
      </pre>
      <figcaption className="code-preview__caption">
        Example trace view: line {HIGHLIGHTED_LINE} is the current step.
      </figcaption>
    </figure>
  )
}

export default CodePreview
