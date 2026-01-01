const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// Auth API
export const authApi = {
  async getAuthUrl() {
    const response = await fetch(`${API_URL}/auth/google`, {
      credentials: 'include'
    });
    return response.json();
  },

  async getStatus() {
    const response = await fetch(`${API_URL}/api/auth/status`, {
      credentials: 'include'
    });
    return response.json();
  },

  async logout() {
    const response = await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      credentials: 'include'
    });
    return response.json();
  }
};

// Sync API
export const syncApi = {
  async upload(data: any) {
    const response = await fetch(`${API_URL}/api/sync/upload`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  async download() {
    const response = await fetch(`${API_URL}/api/sync/download`, {
      credentials: 'include'
    });
    return response.json();
  }
};

// Reminder API
export const reminderApi = {
  async sendTest() {
    const response = await fetch(`${API_URL}/api/reminders/test`, {
      method: 'POST',
      credentials: 'include'
    });
    return response.json();
  },

  async checkReminders() {
    const response = await fetch(`${API_URL}/api/reminders/check`, {
      method: 'POST',
      credentials: 'include'
    });
    return response.json();
  }
};
