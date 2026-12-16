// API Base URL (override with VITE_API_URL, without a trailing /api)
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://qa-daily-backend-production-95b9.up.railway.app'
).replace(/\/api\/?$/, '').replace(/\/$/, '');

export const AUTH_EXPIRED_EVENT = 'qa:auth-expired';

class ApiService {
  // ==========================================
  // HELPER METHODS
  // ==========================================
  
  getAuthToken() {
    return localStorage.getItem('token');
  }

  async fetchWithAuth(url, options = {}) {
    const token = this.getAuthToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': `Bearer ${token}` }),
      ...options.headers
    };

    const response = await fetch(url, {
      ...options,
      headers
    });

    if (!response.ok) {
      // A rejected token means the session is over: let the app log out cleanly.
      if (response.status === 401 && token) {
        window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
      }
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      const err = new Error(error.error || error.message || `HTTP error! status: ${response.status}`);
      err.status = response.status;
      throw err;
    }

    if (response.status === 204) return {};
    return response.json().catch(() => ({}));
  }

  // Public endpoints: include the token when we have one so the server can
  // personalise (e.g. return the user's own vote), but never fail on 401.
  authHeaders() {
    const token = this.getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // ==========================================
  // 🆕 PACKAGE 3: TOOLTIPS API
  // ==========================================

  async getTooltips() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/tooltips`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return response.json();
    } catch (error) {
      console.error('Error fetching tooltips:', error);
      throw error;
    }
  }

  // ==========================================
  // 🆕 PACKAGE 3: USER PROFILE HOVER API
  // ==========================================

  async getUserProfile(userId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/user/profile/${userId}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return response.json();
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  // ==========================================
  // 🆕 PACKAGE 3: SHARE TRACKING API
  // ==========================================

  async getArticleShareUrl(articleId) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/articles/${articleId}/share`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return response.json();
    } catch (error) {
      console.error('Error getting share URL:', error);
      throw error;
    }
  }

  async trackArticleView(articleId, referrer = null) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/articles/${articleId}/view`, {
        method: 'POST',
        body: JSON.stringify({ referrer })
      });
    } catch (error) {
      console.error('Error tracking article view:', error);
      // Don't throw - tracking failures shouldn't break the app
    }
  }

  // ==========================================
  // 🆕 PACKAGE 3: FOLLOW/BLOCK SOURCES API
  // ==========================================

  async followSource(sourceId) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/sources/${sourceId}/follow`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Error following source:', error);
      throw error;
    }
  }

  async unfollowSource(sourceId) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/sources/${sourceId}/follow`, {
        method: 'DELETE'
      });
    } catch (error) {
      console.error('Error unfollowing source:', error);
      throw error;
    }
  }

  async blockSource(sourceId) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/sources/${sourceId}/block`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Error blocking source:', error);
      throw error;
    }
  }

  async unblockSource(sourceId) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/sources/${sourceId}/block`, {
        method: 'DELETE'
      });
    } catch (error) {
      console.error('Error unblocking source:', error);
      throw error;
    }
  }

  async getFollowedSources() {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/sources/user/following`);
    } catch (error) {
      console.error('Error fetching followed sources:', error);
      throw error;
    }
  }

  async getBlockedSources() {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/sources/user/blocked`);
    } catch (error) {
      console.error('Error fetching blocked sources:', error);
      throw error;
    }
  }

  async getSourceStatus(sourceId) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/sources/${sourceId}/status`);
    } catch (error) {
      console.error('Error fetching source status:', error);
      throw error;
    }
  }

  // ==========================================
  // ARTICLES
  // ==========================================

  // Ranked feeds: mode 'trending' (public) or 'foryou' (signed in).
  // Tools with stories in the last 30 days: [{ slug, name, count }], most covered first.
  async getTools() {
    const response = await fetch(`${API_BASE_URL}/api/articles/tools`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return data.tools || [];
  }

  // Same return shape as getLatestArticles.
  async getRankedFeed(mode, filters = {}) {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', filters.page);
    params.append('limit', filters.limit || 30);
    if (filters.category && filters.category !== 'all') params.append('category', filters.category);
    if (filters.tool) params.append('tool', filters.tool);
    const path = mode === 'foryou' ? 'for-you' : 'trending';
    const response = await fetch(`${API_BASE_URL}/api/feed/${path}?${params.toString()}`, {
      headers: this.authHeaders(),
      signal: filters.signal,
    });
    if (!response.ok) {
      const error = new Error(`HTTP error! status: ${response.status}`);
      error.status = response.status;
      throw error;
    }
    const data = await response.json();
    return {
      articles: data.articles || [],
      pagination: data.pagination || { page: filters.page || 1, hasMore: false, total: 0 },
      personalized: data.personalized,
    };
  }

  async getLatestArticles(filters = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filters.page) params.append('page', filters.page);
      params.append('limit', filters.limit || 30);
      if (filters.search) params.append('search', filters.search);
      
      if (filters.category && filters.category !== 'all') {
        params.append('category', filters.category);
      }
      
      if (filters.sort) params.append('sort', filters.sort);
      if (filters.source) params.append('source', filters.source);
      if (filters.tool) params.append('tool', filters.tool);
      
      if (filters.sourceIds && filters.sourceIds.length > 0) {
        params.append('sourceIds', filters.sourceIds.join(','));
      }
      
      const url = `${API_BASE_URL}/api/articles/latest?${params.toString()}`;
      const response = await fetch(url, { headers: this.authHeaders(), signal: filters.signal });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      return {
        articles: data.articles || data.data || data,
        pagination: data.pagination || {
          page: filters.page || 1,
          limit: filters.limit || 30,
          total: (data.articles || data.data || data).length,
          hasMore: false
        }
      };
    } catch (error) {
      if (error.name !== 'AbortError') console.error('Error fetching articles:', error);
      throw error;
    }
  }

  async getRelatedArticles(id, limit = 6) {
    const response = await fetch(`${API_BASE_URL}/api/articles/${id}/related?limit=${limit}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return Array.isArray(data.articles) ? data.articles : [];
  }

  async getArticleById(id) {
    try {
      let response = await fetch(`${API_BASE_URL}/api/articles/${id}`, { headers: this.authHeaders() });
      // An expired token shouldn't hide a public story.
      if (response.status === 401) response = await fetch(`${API_BASE_URL}/api/articles/${id}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return response.json();
    } catch (error) {
      console.error('Error fetching article:', error);
      throw error;
    }
  }

  async submitArticle(articleData) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/articles/submit`, {
        method: 'POST',
        body: JSON.stringify(articleData)
      });
    } catch (error) {
      console.error('Error submitting article:', error);
      throw error;
    }
  }

  async getSources() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/sources`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error fetching sources:', error);
      throw error;
    }
  }

  // ==========================================
  // VOTING (ARTICLES)
  // ==========================================

  async voteOnArticle(articleId, voteType) {
  try {
    return await this.fetchWithAuth(
      `${API_BASE_URL}/api/articles/${articleId}/vote`,  // ✅ Changed path
      {
        method: 'POST',
        body: JSON.stringify({ vote_type: voteType })
      }
    );
  } catch (error) {
    console.error('Error voting on article:', error);
    throw error;
  }
}

  async getUserVoteForArticle(articleId) {
    try {
      const response = await this.fetchWithAuth(
        `${API_BASE_URL}/api/votes-comments/articles/${articleId}/vote`
      );
      return response.voteType;
    } catch (error) {
      console.error('Error fetching user vote:', error);
      return null;
    }
  }

  async getArticleVoteStatus(articleId) {
    try {
      return await this.fetchWithAuth(
        `${API_BASE_URL}/api/votes-comments/articles/${articleId}/vote`
      );
    } catch (error) {
      console.error('Error getting vote status:', error);
      throw error;
    }
  }

  // ==========================================
  // COMMENTS
  // ==========================================

  async getComments(articleId, sort = 'newest') {
    try {
      const params = new URLSearchParams({ sort });
      const response = await fetch(
        `${API_BASE_URL}/api/votes-comments/articles/${articleId}/comments?${params}`,
        { headers: this.authHeaders() }
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return response.json();
    } catch (error) {
      console.error('Error fetching comments:', error);
      throw error;
    }
  }

  async getCommentReplies(commentId) {
    try {
      const params = new URLSearchParams({
        limit: 100,
        sort: 'oldest',
        _t: Date.now()
      });
      
      const url = `${API_BASE_URL}/api/votes-comments/comments/${commentId}/replies?${params}`;
      const response = await this.fetchWithAuth(url);
      
      return response;
    } catch (error) {
      console.error('Error fetching replies:', error);
      throw error;
    }
  }

  async createComment(articleId, content, parentId = null) {
    try {
      return await this.fetchWithAuth(
        `${API_BASE_URL}/api/votes-comments/articles/${articleId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({ content, parentId })
        }
      );
    } catch (error) {
      console.error('Error creating comment:', error);
      throw error;
    }
  }

  async editComment(commentId, content) {
    try {
      return await this.fetchWithAuth(
        `${API_BASE_URL}/api/votes-comments/comments/${commentId}`,
        {
          method: 'PUT',
          body: JSON.stringify({ content })
        }
      );
    } catch (error) {
      console.error('Error editing comment:', error);
      throw error;
    }
  }

  async deleteComment(commentId) {
    try {
      return await this.fetchWithAuth(
        `${API_BASE_URL}/api/votes-comments/comments/${commentId}`,
        {
          method: 'DELETE'
        }
      );
    } catch (error) {
      console.error('Error deleting comment:', error);
      throw error;
    }
  }

  // ==========================================
  // COMMENT VOTING
  // ==========================================

  async voteOnComment(commentId, voteType) {
    try {
      return await this.fetchWithAuth(
        `${API_BASE_URL}/api/votes-comments/comments/${commentId}/vote`,
        {
          method: 'POST',
          body: JSON.stringify({ type: voteType })
        }
      );
    } catch (error) {
      console.error('Error voting on comment:', error);
      throw error;
    }
  }

  // ==========================================
  // AUTHENTICATION
  // ==========================================

  async login(email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Login failed' }));
        throw new Error(error.error || 'Login failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('Error logging in:', error);
      throw error;
    }
  }

  async register(name, email, password) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Registration failed' }));
        throw new Error(error.error || 'Registration failed');
      }
      
      return response.json();
    } catch (error) {
      console.error('Error registering:', error);
      throw error;
    }
  }

  // ==========================================
  // USER PROFILE
  // ==========================================

  async updateProfile(userData) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/user/profile`, {
        method: 'PUT',
        body: JSON.stringify(userData)
      });
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  async changePassword(currentPassword, newPassword) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/user/password`, {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword })
      });
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  // ==========================================
  // BOOKMARKS
  // ==========================================

  async bookmarkArticle(articleId) {
    try {
      return await this.fetchWithAuth(
        `${API_BASE_URL}/api/bookmarks/${articleId}`,
        { method: 'POST' }
      );
    } catch (error) {
      console.error('Error bookmarking article:', error);
      throw error;
    }
  }

  async unbookmarkArticle(articleId) {
    try {
      return await this.fetchWithAuth(
        `${API_BASE_URL}/api/bookmarks/${articleId}`,
        { method: 'DELETE' }
      );
    } catch (error) {
      console.error('Error unbookmarking article:', error);
      throw error;
    }
  }

  async getBookmarks() {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/bookmarks`);
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
      throw error;
    }
  }

  // ==========================================
  // SOURCES & PREFERENCES
  // ==========================================

  async getAllSources() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/sources/all`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return response.json();
    } catch (error) {
      console.error('Error fetching all sources:', error);
      throw error;
    }
  }

  async updateSourcePreferences(preferences) {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/user/preferences/sources`, {
        method: 'PUT',
        body: JSON.stringify(preferences)
      });
    } catch (error) {
      console.error('Error updating source preferences:', error);
      throw error;
    }
  }

  // ---------- Morning Brief (daily email) ----------
  getDigestSettings() {
    return this.fetchWithAuth(`${API_BASE_URL}/api/digest/settings`);
  }

  updateDigestSettings(enabled) {
    return this.fetchWithAuth(`${API_BASE_URL}/api/digest/settings`, {
      method: 'PUT',
      body: JSON.stringify({ enabled }),
    });
  }

  // Admin: whether the signed-in user may open admin pages, and the stats.
  async getAdminMe() {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/admin/me`);
    } catch {
      return { admin: false };
    }
  }

  getAdminStats() {
    return this.fetchWithAuth(`${API_BASE_URL}/api/admin/stats`);
  }

  sendTestDigest() {
    return this.fetchWithAuth(`${API_BASE_URL}/api/digest/send-test`, { method: 'POST' });
  }

  async unsubscribeDigest(token) {
    const response = await fetch(
      `${API_BASE_URL}/api/digest/unsubscribe?token=${encodeURIComponent(token || '')}`,
      { method: 'POST' }
    );
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || 'Could not unsubscribe');
    return data;
  }

  async getUserPreferences() {
    try {
      return await this.fetchWithAuth(`${API_BASE_URL}/api/user/preferences`);
    } catch (error) {
      console.error('Error fetching user preferences:', error);
      throw error;
    }
  }
}

export default new ApiService();