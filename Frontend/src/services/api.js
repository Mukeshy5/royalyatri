async function requestApi(apiUrl, path, options = {}) {
  const { token, headers = {}, ...fetchOptions } = options
  const response = await fetch(apiUrl + path, {
    ...fetchOptions,
    headers: {
      ...(fetchOptions.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...headers,
    },
  })
  const result = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(result.message || 'The request could not be completed.')
    error.status = response.status
    throw error
  }
  return result
}

export async function fetchPackages(apiUrl, options = {}) {
  const result = await requestApi(apiUrl, '/packages', options)
  if (!Array.isArray(result.data)) throw new Error(result.message || 'Tour listings are temporarily unavailable.')
  return result.data
}

export function submitEnquiry(apiUrl, enquiry) {
  return requestApi(apiUrl, '/enquiries', {
    method: 'POST',
    body: JSON.stringify(enquiry),
  })
}

export function adminLogin(apiUrl, credentials) {
  return requestApi(apiUrl, '/admin/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  })
}

export function createAdminAccount(apiUrl, token, account) {
  return requestApi(apiUrl, '/admin/accounts', {
    method: 'POST',
    token,
    body: JSON.stringify(account),
  })
}

export function adminRequest(apiUrl, path, token, options = {}) {
  return requestApi(apiUrl, path, { ...options, token })
}
