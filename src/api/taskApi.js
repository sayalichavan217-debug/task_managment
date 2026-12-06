import axiosClient from './axiosClient';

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

  deleteUser: async (userId) => {
    const { data } = await axiosClient.delete(`/users/${encodeURIComponent(userId)}`);
    return data;
  }
};
