const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// Helper function for API calls
async function fetchApi(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    credentials: 'include',
  }

  try {
    const response = await fetch(url, config)

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }))
      throw new Error(error.error || error.message || 'Request failed')
    }

    // Handle no-content responses
    if (response.status === 204) {
      return null
    }

    return response.json()
  } catch (error) {
    console.error(`API Error [${endpoint}]:`, error.message)
    throw error
  }
}

// Projects API
export const projectsApi = {
  getAll: async () => {
    return fetchApi('/projects')
  },

  getById: async (id) => {
    return fetchApi(`/projects/${id}`)
  },

  create: async (projectData) => {
    return fetchApi('/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
    })
  },

  update: async (id, projectData) => {
    return fetchApi(`/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(projectData),
    })
  },

  delete: async (id) => {
    return fetchApi(`/projects/${id}`, {
      method: 'DELETE',
    })
  },
}

// Skills API
export const skillsApi = {
  getAll: async () => {
    return fetchApi('/skills')
  },

  getById: async (id) => {
    return fetchApi(`/skills/${id}`)
  },

  create: async (skillData) => {
    return fetchApi('/skills', {
      method: 'POST',
      body: JSON.stringify(skillData),
    })
  },

  update: async (id, skillData) => {
    return fetchApi(`/skills/${id}`, {
      method: 'PUT',
      body: JSON.stringify(skillData),
    })
  },

  delete: async (id) => {
    return fetchApi(`/skills/${id}`, {
      method: 'DELETE',
    })
  },
}

// Auth API
export const authApi = {
  signUp: async (email, password, name) => {
    return fetchApi('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    })
  },

  signIn: async (email, password) => {
    return fetchApi('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  },

  signOut: async () => {
    return fetchApi('/auth/signout', {
      method: 'POST',
    })
  },

  getSession: async () => {
    return fetchApi('/auth/session')
  },
}

// Upload API
export const uploadApi = {
  uploadImage: async (imageBase64) => {
    return fetchApi('/upload/image', {
      method: 'POST',
      body: JSON.stringify({ image: imageBase64 }),
    })
  },

  deleteImage: async (publicId) => {
    return fetchApi(`/upload/image/${publicId}`, {
      method: 'DELETE',
    })
  },
}

export default {
  projects: projectsApi,
  skills: skillsApi,
  auth: authApi,
  upload: uploadApi,
}
