/**
 * Small fetch wrapper for the CodeAble Flask API.
 * Throws ApiError with a readable message for network and HTTP failures.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const DEFAULT_TIMEOUT_MS = 8000

export class ApiError extends Error {
  constructor(message, { status = null, data = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

async function request(path, { timeoutMs = DEFAULT_TIMEOUT_MS, ...options } = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  let response
  let data = null
  try {
    response = await fetch(`${API_BASE_URL}/api${path}`, {
      headers: { Accept: 'application/json', ...options.headers },
      ...options,
      signal: controller.signal,
    })
    const contentType = response.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
      data = await response.json().catch((error) => {
        if (error.name === 'AbortError') throw error
        return null
      })
    }
  } catch (error) {
    const message =
      error.name === 'AbortError'
        ? 'The server took too long to respond.'
        : 'Unable to reach the CodeAble server.'
    throw new ApiError(message)
  } finally {
    clearTimeout(timer)
  }

  if (!response.ok) {
    // The Vite dev proxy answers 502/504 without a JSON body when Flask is not running.
    if (!data && [502, 504].includes(response.status)) {
      throw new ApiError('Unable to reach the CodeAble server.', { status: response.status })
    }
    const message = data?.error?.message || `Request failed with status ${response.status}.`
    throw new ApiError(message, { status: response.status, data })
  }
  return data
}

export function getHealth() {
  return request('/health')
}

export function getModules() {
  return request('/modules')
}

export function getModule(slug) {
  return request(`/modules/${encodeURIComponent(slug)}`)
}

export function getQuiz(slug) {
  return request(`/modules/${encodeURIComponent(slug)}/quiz`)
}

/** answers: { questionId: optionId }. Graded by the server, which returns feedback and score. */
export function submitQuiz(slug, answers) {
  return request(`/modules/${encodeURIComponent(slug)}/quiz/attempts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ answers }),
  })
}

export function getProgress() {
  return request('/progress')
}
