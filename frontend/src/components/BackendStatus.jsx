import { useCallback, useEffect, useState } from 'react'
import { getHealth } from '../services/api'
import './BackendStatus.css'

const STATUS_TEXT = {
  loading: 'Checking server connection…',
  ok: 'Backend is online and the database is connected.',
  degraded: 'Backend is running, but the database is unavailable.',
  error: 'Backend is not reachable.',
}

// While the backend is unreachable or degraded, re-check periodically so the
// status updates on its own once Flask starts.
const RECHECK_INTERVAL_MS = 10000

function BackendStatus() {
  const [state, setState] = useState({ status: 'loading', data: null, error: null })

  const fetchHealth = useCallback(async () => {
    try {
      const data = await getHealth()
      return { status: data.status === 'ok' ? 'ok' : 'degraded', data, error: null }
    } catch (error) {
      const degraded = error.status === 503 && error.data
      return {
        status: degraded ? 'degraded' : 'error',
        data: degraded ? error.data : null,
        error: error.message,
      }
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchHealth().then((result) => {
      if (!cancelled) setState(result)
    })
    return () => {
      cancelled = true
    }
  }, [fetchHealth])

  useEffect(() => {
    if (state.status !== 'error' && state.status !== 'degraded') return undefined
    let cancelled = false
    const timer = setTimeout(() => {
      fetchHealth().then((result) => {
        if (!cancelled) setState(result)
      })
    }, RECHECK_INTERVAL_MS)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [state, fetchHealth])

  const handleRetry = async () => {
    setState({ status: 'loading', data: null, error: null })
    setState(await fetchHealth())
  }

  const { status, data, error } = state

  return (
    <section id="status" className="section" aria-labelledby="status-title">
      <div className="container">
        <div className={`status-card status-card--${status}`}>
          <div>
            <h2 id="status-title" className="status-card__title">
              System status
            </h2>
            <p className="status-card__message" role="status" aria-live="polite">
              <span className="status-indicator" aria-hidden="true" />
              {STATUS_TEXT[status]}
            </p>
            {data && (
              <dl className="status-details">
                <div>
                  <dt>Service</dt>
                  <dd>{data.service}</dd>
                </div>
                <div>
                  <dt>API version</dt>
                  <dd>{data.version}</dd>
                </div>
                <div>
                  <dt>Database</dt>
                  <dd>{data.database?.status}</dd>
                </div>
              </dl>
            )}
            {status === 'error' && (
              <p className="status-card__hint">
                {error} Start the Flask server with <code>python run.py</code> in the{' '}
                <code>backend</code> folder. This panel re-checks automatically every{' '}
                {RECHECK_INTERVAL_MS / 1000} seconds.
              </p>
            )}
          </div>
          <button
            type="button"
            className="button button--secondary"
            onClick={handleRetry}
            disabled={status === 'loading'}
          >
            Check again
          </button>
        </div>
      </div>
    </section>
  )
}

export default BackendStatus
