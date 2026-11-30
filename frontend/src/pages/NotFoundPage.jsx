import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useApiResource'
import PageHeader from './PageHeader'
import './pages.css'

function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <>
      <PageHeader title="Page not found">
        <p>The page you were looking for does not exist.</p>
      </PageHeader>
      <div className="container section section--tight">
        <Link to="/" className="button button--primary">
          Go to the home page
        </Link>
      </div>
    </>
  )
}

export default NotFoundPage
