import './StatusMessage.css'

/** Loading and error states for pages that fetch data from the API. */
function StatusMessage({ status, error, onRetry, loadingText = 'Loading…' }) {
  if (status === 'loading') {
    return (
      <p className="status-message" role="status">
        <span className="status-message__spinner" aria-hidden="true" />
        {loadingText}
      </p>
    )
  }
  return (
    <div className="status-message status-message--error" role="alert">
      <p>
        <strong>Something went wrong.</strong> {error?.message || 'The request failed.'}
      </p>
      {error?.status == null && (
        <p className="status-message__hint">
          Make sure the Flask backend is running (<code>python run.py</code> in the backend folder).
        </p>
      )}
      {onRetry && (
        <button type="button" className="button button--secondary" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  )
}

export default StatusMessage
