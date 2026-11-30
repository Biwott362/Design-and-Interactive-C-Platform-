import { useId, useState } from 'react'
import ChoiceList from '../quiz/ChoiceList'

/** A single formative practice question with instant feedback in the browser. */
function PracticeQuestion({ question, options, answer, explanation }) {
  const [selected, setSelected] = useState(null)
  const [checked, setChecked] = useState(false)
  const legendId = useId()
  const isCorrect = selected === answer

  const handleSelect = (optionId) => {
    setSelected(optionId)
    setChecked(false)
  }

  return (
    <div className="practice">
      <p className="practice__label">Practice question</p>
      <fieldset className="choice-fieldset" aria-describedby={checked ? `${legendId}-fb` : undefined}>
        <legend id={legendId} className="practice__question">
          {question}
        </legend>
        <ChoiceList
          name={legendId}
          options={options}
          selected={selected}
          onSelect={handleSelect}
          correctOption={checked ? answer : null}
        />
      </fieldset>
      <button
        type="button"
        className="button button--primary"
        onClick={() => setChecked(true)}
        disabled={selected === null}
      >
        Check answer
      </button>
      <div id={`${legendId}-fb`} aria-live="polite">
        {checked && (
          <p className={`feedback ${isCorrect ? 'feedback--correct' : 'feedback--incorrect'}`}>
            <strong>{isCorrect ? 'Correct. ' : 'Not quite. '}</strong>
            {explanation}
          </p>
        )}
      </div>
    </div>
  )
}

export default PracticeQuestion
