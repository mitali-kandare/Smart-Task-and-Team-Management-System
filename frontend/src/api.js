const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const defaultHeaders = (token) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

async function request(path, token, options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: defaultHeaders(token),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
}

export const auth = {
  login: (payload) => request('/auth/login', null, { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => request('/auth/register', null, { method: 'POST', body: JSON.stringify(payload) }),
  profile: (token) => request('/auth/profile', token),
  users: (token) => request('/auth/users', token),
};

export const projects = {
  list: (token, search = '') => request(`/projects?search=${encodeURIComponent(search)}`, token),
  get: (token, id) => request(`/projects/${id}`, token),
  create: (token, payload) => request('/projects', token, { method: 'POST', body: JSON.stringify(payload) }),
  update: (token, id, payload) => request(`/projects/${id}`, token, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (token, id) => request(`/projects/${id}`, token, { method: 'DELETE' }),
};

export const tasks = {
  list: (token, projectId) => request(`/tasks?projectId=${projectId || ''}`, token),
  create: (token, payload) => request('/tasks', token, { method: 'POST', body: JSON.stringify(payload) }),
  update: (token, id, payload) => request(`/tasks/${id}`, token, { method: 'PUT', body: JSON.stringify(payload) }),
  remove: (token, id) => request(`/tasks/${id}`, token, { method: 'DELETE' }),
};
