import './Quiz.css'

/**
 * Radio-button options shared by practice questions and the quiz.
 * When `correctOption` is set, options are marked correct/incorrect.
 */
function ChoiceList({ name, options, selected, onSelect, correctOption = null, disabled = false }) {
  return (
    <ul className="choices">
      {options.map((option) => {
        const id = `${name}-${option.id}`
        let mark = ''
        if (correctOption) {
          if (option.id === correctOption) mark = 'correct'
          else if (option.id === selected) mark = 'incorrect'
        }
        return (
          <li key={option.id}>
            <label htmlFor={id} className={`choice${mark ? ` choice--${mark}` : ''}`}>
              <input
                id={id}
                type="radio"
                name={name}
                value={option.id}
                checked={selected === option.id}
                onChange={() => onSelect(option.id)}
                disabled={disabled}
              />
              <span className="choice__text">{option.text}</span>
              {mark === 'correct' && <span className="choice__mark">Correct answer</span>}
              {mark === 'incorrect' && <span className="choice__mark">Your answer</span>}
            </label>
          </li>
        )
      })}
    </ul>
  )
}

export default ChoiceList
