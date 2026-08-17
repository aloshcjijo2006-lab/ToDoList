/**
 * API Service Layer for communicating with Django REST Framework backend
 */

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');

/**
 * Helper to get authentication token from localStorage
 */
export const getToken = () => localStorage.getItem('token');

/**
 * Helper to set authentication token in localStorage
 */
export const setToken = (token) => {
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
};

/**
 * Universal fetch wrapper with error handling and automatic Auth header
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = getToken();

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Token ${token}` } : {}),
    ...options.headers,
  };

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    // 204 No Content
    if (response.status === 204) {
      return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      // Parse Django/DRF error message
      let errorMessage = 'An unexpected error occurred.';
      if (data) {
        if (typeof data === 'string') {
          errorMessage = data;
        } else if (data.detail) {
          errorMessage = data.detail;
        } else if (data.message) {
          errorMessage = data.message;
        } else if (data.non_field_errors) {
          errorMessage = Array.isArray(data.non_field_errors)
            ? data.non_field_errors.join(' ')
            : data.non_field_errors;
        } else {
          // Flatten field errors: { title: ["This field is required"] }
          const errors = Object.entries(data)
            .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(' ') : msgs}`)
            .join(' | ');
          if (errors) errorMessage = errors;
        }
      }
      const error = new Error(errorMessage);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      throw new Error('Unable to connect to the backend server. Please make sure Django is running on http://127.0.0.1:8000.');
    }
    throw err;
  }
}

/**
 * Authentication Endpoints
 */
export const authAPI = {
  register: (userData) =>
    request('/auth/register/', {
      method: 'POST',
      body: JSON.stringify(userData),
    }),

  login: (credentials) =>
    request('/auth/login/', {
      method: 'POST',
      body: JSON.stringify(credentials),
    }),

  logout: () =>
    request('/auth/logout/', {
      method: 'POST',
    }),

  getCurrentUser: () =>
    request('/auth/user/', {
      method: 'GET',
    }),
};

/**
 * Tasks Endpoints
 */
export const taskAPI = {
  getTasks: () =>
    request('/tasks/', {
      method: 'GET',
    }),

  createTask: (title) =>
    request('/tasks/', {
      method: 'POST',
      body: JSON.stringify({ title }),
    }),

  updateTask: (id, updates) =>
    request(`/tasks/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    }),

  deleteTask: (id) =>
    request(`/tasks/${id}/`, {
      method: 'DELETE',
    }),
};
