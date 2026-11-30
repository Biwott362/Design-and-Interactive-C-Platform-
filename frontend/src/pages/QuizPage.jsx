import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import Quiz from '../components/quiz/Quiz'
import StatusMessage from '../components/StatusMessage'
import { useApiResource, useDocumentTitle } from '../hooks/useApiResource'
import { getQuiz } from '../services/api'
import PageHeader from './PageHeader'
import './pages.css'

function QuizPage({ slug }) {
  const fetchQuiz = useCallback(() => getQuiz(slug), [slug])
  const { status, data: quiz, error, reload } = useApiResource(fetchQuiz)
  useDocumentTitle(quiz ? `${quiz.module.title} quiz` : 'Quiz')

  return (
    <>
      <PageHeader eyebrow="Assessment" title={quiz ? `${quiz.module.title} quiz` : 'Quiz'}>
        {quiz && (
          <p>
            Answer all {quiz.questions.length} questions, then submit to see your score and an
            explanation for each answer. The pass mark is {quiz.pass_percentage}%.
          </p>
        )}
      </PageHeader>
      <section className="section section--tight">
        <div className="container quiz-container">
          <p>
            <Link to={`/learn/${slug}`}>← Back to the lesson</Link>
          </p>
          {status === 'ready' ? (
            <Quiz quiz={quiz} />
          ) : (
            <StatusMessage
              status={status}
              error={error}
              onRetry={error?.status === 404 ? null : reload}
              loadingText="Loading quiz…"
            />
          )}
        </div>
      </section>
    </>
  )
}

export default QuizPage
