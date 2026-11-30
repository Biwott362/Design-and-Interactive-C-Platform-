import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { submitQuiz } from '../../services/api'
import CodeBlock from '../CodeBlock'
import ChoiceList from './ChoiceList'
import './Quiz.css'

const TYPE_LABELS = {
  multiple_choice: 'Multiple choice',
  predict_output: 'Predict the output',
  identify_type: 'Identify the data type',
}

/** Module assessment. Answers are graded by the Flask API, which also stores the attempt. */
function Quiz({ quiz }) {
  const { module, questions, pass_percentage: passPercentage } = quiz
  const [answers, setAnswers] = useState({})
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [showMissing, setShowMissing] = useState(false)
  const summaryRef = useRef(null)

  const unanswered = questions.filter((question) => !answers[question.id]).length
  const resultsById = Object.fromEntries((result?.results || []).map((item) => [item.question_id, item]))

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    if (unanswered > 0) {
      // Point the learner to the first unanswered question instead of silently ignoring the click.
      setShowMissing(true)
      const firstMissing = questions.find((question) => !answers[question.id])
      document.querySelector(`input[name="${firstMissing.id}"]`)?.focus()
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      const data = await submitQuiz(module.slug, answers)
      setResult(data)
      requestAnimationFrame(() => summaryRef.current?.focus())
    } catch (submitError) {
      setError(submitError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleRetry = () => {
    setAnswers({})
    setResult(null)
    setShowMissing(false)
    window.scrollTo(0, 0)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {result && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          className={`quiz-summary ${result.passed ? 'quiz-summary--passed' : 'quiz-summary--failed'}`}
          role="status"
        >
          <h2>{result.passed ? 'Well done!' : 'Keep practising'}</h2>
          <p className="quiz-summary__score">
            You scored {result.score} out of {result.total} ({result.percentage}%).
          </p>
          <p>
            {result.passed
              ? `You reached the ${passPercentage}% pass mark, so this module is now marked as completed.`
              : `The pass mark is ${passPercentage}%. Review the explanations below, revisit the lesson and try again.`}
          </p>
          <div className="quiz-actions">
            <button type="button" className="button button--primary" onClick={handleRetry}>
              Try again
            </button>
            <Link to={`/learn/${module.slug}`} className="button button--secondary">
              Back to the lesson
            </Link>
            <Link to="/progress" className="button button--secondary">
              View progress
            </Link>
          </div>
        </div>
      )}

      {questions.map((question, index) => {
        const feedback = resultsById[question.id]
        const legendId = `${question.id}-legend`
        const isMissing = showMissing && !answers[question.id]
        return (
          <fieldset
            key={question.id}
            className={`quiz-question choice-fieldset${isMissing ? ' quiz-question--missing' : ''}`}
            aria-labelledby={legendId}
          >
            <div className="quiz-question__meta">
              <span>
                Question {index + 1} of {questions.length}
              </span>
              <span className="badge badge--info">{TYPE_LABELS[question.type]}</span>
              {isMissing && <span className="badge badge--warning">Not answered</span>}
            </div>
            <p id={legendId} className="quiz-question__prompt">
              {question.prompt}
            </p>
            {question.code && <CodeBlock code={question.code} filename={`question-${index + 1}.cpp`} />}
            <ChoiceList
              name={question.id}
              options={question.options}
              selected={answers[question.id] || null}
              onSelect={(optionId) => setAnswers((current) => ({ ...current, [question.id]: optionId }))}
              correctOption={feedback?.correct_option || null}
              disabled={Boolean(result)}
            />
            {feedback && (
              <p className={`feedback ${feedback.is_correct ? 'feedback--correct' : 'feedback--incorrect'}`}>
                <strong>{feedback.is_correct ? 'Correct. ' : 'Incorrect. '}</strong>
                {feedback.explanation}
              </p>
            )}
          </fieldset>
        )
      })}

      {!result && (
        <div className="quiz-actions">
          <button type="submit" className="button button--primary" disabled={submitting}>
            {submitting ? 'Checking…' : 'Submit answers'}
          </button>
          <p className={`quiz-actions__hint${showMissing && unanswered > 0 ? ' quiz-actions__hint--warning' : ''}`} aria-live="polite">
            {unanswered > 0
              ? `${unanswered} of ${questions.length} questions still need an answer.`
              : 'All questions answered. Submit to see your score and feedback.'}
          </p>
        </div>
      )}
      {error && (
        <p className="feedback feedback--incorrect" role="alert">
          Your answers could not be submitted: {error}
        </p>
      )}
    </form>
  )
}

export default Quiz
