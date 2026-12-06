import axiosClient from './axiosClient';

export const authApi = {
  getMe: async () => {
    const { data } = await axiosClient.get('/auth/me');
    return data.data;
  },

  login: async (credentials) => {
    const { data } = await axiosClient.post('/auth/login', credentials);
    return data.data;
  },

  register: async (payload) => {
    const { data } = await axiosClient.post('/auth/register', payload);
    return data.data;
  },

  logout: async () => {
    const { data } = await axiosClient.post('/auth/logout');
    return data;
  },

  forgotPassword: async (email) => {
    const { data } = await axiosClient.post('/auth/forgot-password', { email });
    return data;
  },

  resetPassword: async (token, password) => {
    const { data } = await axiosClient.post(`/auth/reset-password/${encodeURIComponent(token)}`, {
      password
    });
    return data;
  },

  updatePreferences: async (preferences) => {
    const { data } = await axiosClient.patch('/auth/preferences', preferences);
    return data.data;
  },

  getGoogleConfig: async () => {
    const { data } = await axiosClient.get('/auth/google/config');
    return data;
  },

  googleLogin: async (payload) => {
    const { data } = await axiosClient.post('/auth/google', payload);
    return data.data;
  },

  socialLogin: async (payload) => {
    const { data } = await axiosClient.post('/auth/social', payload);
    return data.data;
  }
};

export const projectApi = {
  getAllProjects: async () => {
    const { data } = await axiosClient.get('/projects');
    return data.data;
  },

  getProjectById: async (projectId) => {
    const { data } = await axiosClient.get(`/projects/${encodeURIComponent(projectId)}`);
    return data.data;
  },

  createProject: async (projectPayload) => {
    const { data } = await axiosClient.post('/projects', projectPayload);
    return data.data;
  },

  updateProject: async (projectId, updates) => {
    const { data } = await axiosClient.put(`/projects/${encodeURIComponent(projectId)}`, updates);
    return data.data;
  },

  deleteProject: async (projectId) => {
    const { data } = await axiosClient.delete(`/projects/${encodeURIComponent(projectId)}`);
    return data;
  }
};

export const dashboardApi = {
  getStats: async (projectId = 'all') => {
    const params = projectId && projectId !== 'all' ? { projectId } : {};
    const { data } = await axiosClient.get('/dashboard/stats', { params });
    return data.data;
  }
};

export const taskApi = {
  getAllTasks: async (params = {}) => {
    const { data } = await axiosClient.get('/tasks', { params });
    return data.data;
  },

  getTaskById: async (taskId) => {
    const { data } = await axiosClient.get(`/tasks/${encodeURIComponent(taskId)}`);
    return data.data;
  },

  createTask: async (taskPayload) => {
    const { data } = await axiosClient.post('/tasks', taskPayload);
    return data.data;
  },

  updateTask: async (taskId, updates) => {
    const { data } = await axiosClient.put(`/tasks/${encodeURIComponent(taskId)}`, updates);
    return data.data;
  },

  updateTaskStatus: async (taskId, columnId, newIndex = null) => {
    const payload = {
      columnId,
      status: columnId,
      ...(newIndex !== null && newIndex !== undefined ? { newIndex } : {})
    };
    const { data } = await axiosClient.patch(`/tasks/${encodeURIComponent(taskId)}/status`, payload);
    return data.data;
  },

  deleteTask: async (taskId) => {
    const { data } = await axiosClient.delete(`/tasks/${encodeURIComponent(taskId)}`);
    return data;
  },

  addSubtask: async (taskId, title) => {
    const { data } = await axiosClient.post(`/tasks/${encodeURIComponent(taskId)}/subtasks`, { title });
    return data.data;
  },

  toggleSubtask: async (taskId, subtaskId) => {
    const { data } = await axiosClient.patch(
      `/tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`
    );
    return data.data;
  },

  deleteSubtask: async (taskId, subtaskId) => {
    const { data } = await axiosClient.delete(
      `/tasks/${encodeURIComponent(taskId)}/subtasks/${encodeURIComponent(subtaskId)}`
    );
    return data.data;
  },

  addComment: async (taskId, text, author) => {
    const { data } = await axiosClient.post(`/tasks/${encodeURIComponent(taskId)}/comments`, {
      text,
      author
    });
    return data.data;
  },

  resetWorkspace: async () => {
    const { data } = await axiosClient.post('/tasks/reset');
    return data.data;
  }
};

export const userApi = {
  getAllUsers: async () => {
    const { data } = await axiosClient.get('/users');
    return data.data;
  },

  createUser: async (userPayload) => {
    const { data } = await axiosClient.post('/users', userPayload);
    return data.data;
  },

  updateUser: async (userId, updates) => {
    const { data } = await axiosClient.put(`/users/${encodeURIComponent(userId)}`, updates);
    return data.data;
  },

  deleteUser: async (userId) => {
    const { data } = await axiosClient.delete(`/users/${encodeURIComponent(userId)}`);
    return data;
  }
};
