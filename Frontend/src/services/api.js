async function requestApi(apiUrl, path, options = {}) {
  const { headers = {}, ...fetchOptions } = options
  const response = await fetch(apiUrl + path, {
    ...fetchOptions,
    credentials: 'include',
    headers: {
      ...(fetchOptions.body ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
  })
  if (response.status === 204) return {}
  let result
  try {
    result = await response.json()
  } catch {
    const error = new Error(response.ok
      ? 'The API returned an invalid response. Ensure the backend is running.'
      : 'The API request could not be completed.')
    error.status = response.status
    throw error
  }
  if (!response.ok) {
    const error = new Error(result.message || 'The request could not be completed.')
    error.status = response.status
    throw error
  }
  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    const error = new Error('The API returned an invalid response. Ensure the backend is running.')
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

export function adminSession(apiUrl) {
  return requestApi(apiUrl, '/admin/session')
}

export function requestAdminAccount(apiUrl, account) {
  return requestApi(apiUrl, '/admin/account-requests', {
    method: 'POST',
    body: JSON.stringify(account),
  })
}

export function adminLogout(apiUrl) {
  return requestApi(apiUrl, '/admin/logout', { method: 'POST' })
}

export function createAdminAccount(apiUrl, account) {
  return requestApi(apiUrl, '/admin/accounts', {
    method: 'POST',
    body: JSON.stringify(account),
  })
}

export function updateAdminAccount(apiUrl, id, account) {
  return requestApi(apiUrl, '/admin/accounts/' + encodeURIComponent(id), {
    method: 'PATCH',
    body: JSON.stringify(account),
  })
}

export function deleteAdminAccount(apiUrl, id) {
  return requestApi(apiUrl, '/admin/accounts/' + encodeURIComponent(id), { method: 'DELETE' })
}

export function fetchAdminAccounts(apiUrl) {
  return requestApi(apiUrl, '/admin/accounts')
}

export function adminRequest(apiUrl, path, options = {}) {
  return requestApi(apiUrl, path, options)
}
