import { useCallback, useEffect, useState } from 'react'

/**
 * Load data from the API. `fetcher` must be stable (module-level or useCallback).
 * Returns { status: 'loading' | 'ready' | 'error', data, error, reload }.
 */
export function useApiResource(fetcher) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null })
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetcher().then(
      (data) => !cancelled && setState({ status: 'ready', data, error: null }),
      (error) => !cancelled && setState({ status: 'error', data: null, error }),
    )
    return () => {
      cancelled = true
    }
  }, [fetcher, reloadKey])

  const reload = useCallback(() => {
    setState({ status: 'loading', data: null, error: null })
    setReloadKey((key) => key + 1)
  }, [])

  return { ...state, reload }
}

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | CodeAble` : 'CodeAble – Interactive C++ Learning'
  }, [title])
}
