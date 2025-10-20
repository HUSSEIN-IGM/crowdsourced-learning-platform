const API_BASE = '/api'

export const api = {
  async request(endpoint, options = {}) {
    const token = localStorage.getItem('token')
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
      },
      ...options
    }

    if (options.body) {
      config.body = JSON.stringify(options.body)
    }

    const response = await fetch(`${API_BASE}${endpoint}`, config)
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Something went wrong')
    }

    return data
  },

  // Auth
  async register(userData) {
    return this.request('/register', { method: 'POST', body: userData })
  },

  async login(credentials) {
    return this.request('/login', { method: 'POST', body: credentials })
  },

  // Learning Paths
  async getLearningPaths() {
    return this.request('/learning-paths')
  },

  async getLearningPath(id) {
    return this.request(`/learning-paths/${id}`)
  },

  async createLearningPath(pathData) {
    return this.request('/learning-paths', { method: 'POST', body: pathData })
  },

  // Module Content
  async getModuleResources(moduleId) {
    return this.request(`/modules/${moduleId}/resources`)
  },

  async getQuiz(moduleId) {
    return this.request(`/modules/${moduleId}/quiz`)
  },

  async submitQuiz(quizId, answers) {
    return this.request(`/quizzes/${quizId}/submit`, { method: 'POST', body: answers })
  },

  // Gamification
  async getLeaderboard() {
    return this.request('/leaderboard')
  },

  async completeModule(moduleData) {
    return this.request('/complete-module', { method: 'POST', body: moduleData })
  },

  // Profile
  async getProfile() {
    return this.request('/profile')
  },

  // Badges
  async getBadges() {
    return this.request('/badges')
  },

  async awardBadge(userId, badgeId) {
    return this.request(`/users/${userId}/badges`, { method: 'POST', body: { badge_id: badgeId } })
  },

  // Community features
  async addComment(resourceId, comment) {
    return this.request(`/resources/${resourceId}/comments`, { method: 'POST', body: { text: comment } })
  },

  async rateResource(resourceId, rating) {
    return this.request(`/resources/${resourceId}/rate`, { method: 'POST', body: { rating } })
  },

  // Challenges
  async getChallenges() {
    return this.request('/challenges')
  },

  // Admin features
  async getPendingPaths() {
    return this.request('/admin/pending-paths')
  },

  async approvePath(pathId) {
    return this.request(`/admin/paths/${pathId}/approve`, { method: 'POST' })
  },

  // Search
  async search(query) {
    return this.request(`/search?q=${encodeURIComponent(query)}`)
  }
}