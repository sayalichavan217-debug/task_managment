import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { COLUMNS, USER_COLOR_PALETTE } from '../constants/data';
import { taskApi, userApi, projectApi, dashboardApi } from '../api/taskApi';
import { useAuth } from './AuthContext';

const BoardContext = createContext(null);

export const BoardProvider = ({ children }) => {
  const { currentUser, isAuthenticated, updatePreferences } = useAuth();

  // UI Preferences (synced with MongoDB user preferences)
  const [themeOverride, setThemeOverride] = useState(null);
  const [sidebarOverride, setSidebarOverride] = useState(null);
  const theme = themeOverride ?? currentUser?.preferences?.theme ?? 'light';
  const isSidebarCollapsed =
    sidebarOverride ?? Boolean(currentUser?.preferences?.sidebarCollapsed);

  // Columns configuration
  const [columns] = useState(COLUMNS);

  // Server-backed Projects, Users, Tasks & Dashboard Stats (MongoDB via REST API)
  const [projects, setProjects] = useState([]);
  const [activeProjectId, setActiveProjectId] = useState('PRJ-101');
  const [users, setUsers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState(null);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [quickFilter, setQuickFilter] = useState('all');

  // View state: 'board' | 'analytics'
  const [activeView, setActiveView] = useState('board');

  // Modal states
  const [selectedTaskId, setSelectedTaskId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createModalDefaultColumn, setCreateModalDefaultColumn] = useState('todo');
  const [deleteConfirmTask, setDeleteConfirmTask] = useState(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);

  // Dragging state
  const [draggingTaskId, setDraggingTaskId] = useState(null);
  const [dragOverColumnId, setDragOverColumnId] = useState(null);
  const [dragOverTargetIndex, setDragOverTargetIndex] = useState(null);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((title, message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 7);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Apply theme attribute to root HTML element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Refresh Dashboard aggregation from MongoDB
  const fetchDashboardStats = useCallback(
    async (projectScope = activeProjectId) => {
      if (!isAuthenticated) return null;
      try {
        const stats = await dashboardApi.getStats(projectScope);
        setDashboardStats(stats);
        return stats;
      } catch {
        return null;
      }
    },
    [isAuthenticated, activeProjectId]
  );

  // Load initial tasks, users, projects, and dashboard stats from MongoDB
  const fetchWorkspaceData = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    setError(null);
    try {
      const [fetchedTasks, fetchedUsers, fetchedProjects, fetchedStats] = await Promise.all([
        taskApi.getAllTasks(),
        userApi.getAllUsers(),
        projectApi.getAllProjects(),
        dashboardApi.getStats(activeProjectId)
      ]);
      const safeProjects = Array.isArray(fetchedProjects) ? fetchedProjects : [];
      setTasks(Array.isArray(fetchedTasks) ? fetchedTasks : []);
      setUsers(Array.isArray(fetchedUsers) ? fetchedUsers : []);
      setProjects(safeProjects);
      setDashboardStats(fetchedStats || null);

      if (
        activeProjectId !== 'all' &&
        safeProjects.length > 0 &&
        !safeProjects.some((p) => p.id === activeProjectId)
      ) {
        setActiveProjectId(safeProjects[0].id);
      }
    } catch (err) {
      const message = err.message || 'Failed to load workspace data from server.';
      setError(message);
      addToast('Connection Error', message, 'error');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, activeProjectId, addToast]);

  useEffect(() => {
    let mounted = true;
    if (!isAuthenticated) {
      return () => {
        mounted = false;
      };
    }

    (async () => {
      try {
        const [fetchedTasks, fetchedUsers, fetchedProjects, fetchedStats] = await Promise.all([
          taskApi.getAllTasks(),
          userApi.getAllUsers(),
          projectApi.getAllProjects(),
          dashboardApi.getStats(activeProjectId)
        ]);
        if (!mounted) return;
        const safeProjects = Array.isArray(fetchedProjects) ? fetchedProjects : [];
        setTasks(Array.isArray(fetchedTasks) ? fetchedTasks : []);
        setUsers(Array.isArray(fetchedUsers) ? fetchedUsers : []);
        setProjects(safeProjects);
        setDashboardStats(fetchedStats || null);
        setError(null);
      } catch (err) {
        if (!mounted) return;
        const message = err.message || 'Failed to load workspace data from server.';
        setError(message);
        addToast('Connection Error', message, 'error');
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [isAuthenticated, activeProjectId, addToast]);

  // Active Project object
  const activeProject = useMemo(() => {
    if (activeProjectId === 'all') {
      return { id: 'all', key: 'ALL', name: 'All Projects', status: 'active', color: '#0052cc' };
    }
    return projects.find((p) => p.id === activeProjectId) || projects[0] || null;
  }, [projects, activeProjectId]);

  // Tasks scoped to the currently active project
  const projectTasks = useMemo(() => {
    if (activeProjectId === 'all') return tasks;
    return tasks.filter((t) => (t.projectId || 'PRJ-101') === activeProjectId);
  }, [tasks, activeProjectId]);

  // User helper to find a user by ID or name
  const getUserById = useCallback(
    (userIdOrName) => {
      if (!userIdOrName || userIdOrName === 'unassigned') return null;
      return (
        users.find(
          (u) =>
            u.id === userIdOrName ||
            u.name.toLowerCase() === String(userIdOrName).toLowerCase() ||
            (userIdOrName === 'sarah' && u.id === 'USR-101') ||
            (userIdOrName === 'alex' && u.id === 'USR-102') ||
            (userIdOrName === 'david' && u.id === 'USR-103') ||
            (userIdOrName === 'elena' && u.id === 'USR-104')
        ) || null
      );
    },
    [users]
  );

  // Project Management (persisted in MongoDB)
  const createProject = useCallback(
    async (projectData) => {
      setIsMutating(true);
      try {
        const created = await projectApi.createProject(projectData);
        setProjects((prev) => [...prev, created]);
        addToast('Project Created', `${created.name} (${created.key}) was created.`, 'success');
        fetchDashboardStats();
        return created;
      } catch (err) {
        addToast('Project Create Failed', err.message, 'error');
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [addToast, fetchDashboardStats]
  );

  const updateProject = useCallback(
    async (projectId, updates) => {
      setIsMutating(true);
      try {
        const updated = await projectApi.updateProject(projectId, updates);
        setProjects((prev) => prev.map((p) => (p.id === projectId ? updated : p)));
        addToast('Project Updated', `Saved changes for ${updated.name}.`, 'info');
        fetchDashboardStats();
        return updated;
      } catch (err) {
        addToast('Project Update Failed', err.message, 'error');
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [addToast, fetchDashboardStats]
  );

  const deleteProject = useCallback(
    async (projectId) => {
      setIsMutating(true);
      try {
        await projectApi.deleteProject(projectId);
        setProjects((prev) => {
          const remaining = prev.filter((p) => p.id !== projectId);
          if (activeProjectId === projectId) {
            setActiveProjectId(remaining[0]?.id || 'all');
          }
          return remaining;
        });
        addToast('Project Deleted', `Removed project ${projectId}.`, 'info');
        fetchDashboardStats();
        return { success: true };
      } catch (err) {
        addToast('Cannot Delete Project', err.message, 'error');
        return { success: false, reason: err.message };
      } finally {
        setIsMutating(false);
      }
    },
    [activeProjectId, addToast, fetchDashboardStats]
  );

  // User Management (persisted in MongoDB)
  const addUser = useCallback(
    async (userData) => {
      if (!userData.name?.trim() || !userData.email?.trim()) {
        addToast('Validation Error', 'Name and Email are required fields.', 'error');
        return null;
      }

      const defaultColor =
        USER_COLOR_PALETTE[users.length % USER_COLOR_PALETTE.length] || '#3B82F6';

      setIsMutating(true);
      try {
        const newUser = await userApi.createUser({
          name: userData.name.trim(),
          email: userData.email.trim().toLowerCase(),
          role: userData.role || 'Developer',
          ...(userData.password ? { password: userData.password } : {}),
          color: userData.color || defaultColor
        });

        setUsers((prev) => [...prev, newUser]);
        addToast('Member Added', `${newUser.name} (${newUser.role}) was added to the team.`, 'success');
        fetchDashboardStats();
        return newUser;
      } catch (err) {
        addToast('Failed to Add Member', err.message, 'error');
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [users.length, addToast, fetchDashboardStats]
  );

  const updateUser = useCallback(
    async (userId, updates) => {
      setIsMutating(true);
      try {
        const updatedUser = await userApi.updateUser(userId, updates);
        setUsers((prev) => prev.map((u) => (u.id === userId ? updatedUser : u)));
        if (updates.name) {
          setTasks((prev) =>
            prev.map((t) => (t.assigneeId === userId ? { ...t, assignee: updatedUser.name } : t))
          );
        }
        addToast('Member Updated', `Updated profile for ${updatedUser.name}.`, 'info');
        fetchDashboardStats();
        return updatedUser;
      } catch (err) {
        addToast('Failed to Update Member', err.message, 'error');
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [addToast, fetchDashboardStats]
  );

  const deleteUser = useCallback(
    async (userId) => {
      const target = users.find((u) => u.id === userId);
      if (!target) return { success: false, reason: 'User not found' };

      setIsMutating(true);
      try {
        await userApi.deleteUser(userId);
        setUsers((prev) => prev.filter((u) => u.id !== userId));

        if (assigneeFilter === userId) {
          setAssigneeFilter('all');
        }

        addToast('Member Removed', `${target.name} was deleted from team.`, 'info');
        fetchDashboardStats();
        return { success: true };
      } catch (err) {
        addToast('Cannot Delete Member', err.message, 'error');
        return { success: false, reason: err.message };
      } finally {
        setIsMutating(false);
      }
    },
    [users, assigneeFilter, addToast, fetchDashboardStats]
  );

  // Derived selected task object
  const selectedTask = useMemo(() => {
    if (!selectedTaskId) return null;
    return tasks.find((t) => t.id === selectedTaskId) || null;
  }, [tasks, selectedTaskId]);

  const setSelectedTask = useCallback((taskOrNull) => {
    if (!taskOrNull) {
      setSelectedTaskId(null);
    } else if (typeof taskOrNull === 'object') {
      setSelectedTaskId(taskOrNull.id);
    } else {
      setSelectedTaskId(taskOrNull);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === 'light' ? 'dark' : 'light';
    setThemeOverride(next);
    if (isAuthenticated) {
      updatePreferences({ theme: next }).catch(() => {});
    }
  }, [theme, isAuthenticated, updatePreferences]);

  const toggleSidebar = useCallback(() => {
    const next = !isSidebarCollapsed;
    setSidebarOverride(next);
    if (isAuthenticated) {
      updatePreferences({ sidebarCollapsed: next }).catch(() => {});
    }
  }, [isSidebarCollapsed, isAuthenticated, updatePreferences]);

  // CRUD Operations (MongoDB via Express API)
  const createTask = useCallback(
    async (taskData) => {
      const assignedUser = getUserById(taskData.assigneeId || taskData.assignee);
      const targetProjectId =
        taskData.projectId && taskData.projectId !== 'all'
          ? taskData.projectId
          : activeProjectId !== 'all'
            ? activeProjectId
            : projects[0]?.id || 'PRJ-101';

      const payload = {
        title: taskData.title.trim(),
        description: taskData.description?.trim() || '',
        columnId: taskData.columnId || 'todo',
        status: taskData.columnId || 'todo',
        issueType: taskData.issueType || 'task',
        priority: taskData.priority || 'medium',
        assigneeId:
          taskData.assigneeId === 'unassigned' ? '' : taskData.assigneeId || assignedUser?.id || '',
        assignee: assignedUser ? assignedUser.name : taskData.assignee || 'Unassigned',
        projectId: targetProjectId,
        tags: Array.isArray(taskData.tags) ? taskData.tags : [],
        storyPoints: taskData.storyPoints ? Number(taskData.storyPoints) : 1,
        dueDate: taskData.dueDate || '',
        subtasks: taskData.subtasks || []
      };

      setIsMutating(true);
      try {
        const createdTask = await taskApi.createTask(payload);
        setTasks((prev) => [createdTask, ...prev]);
        setError(null);
        addToast(
          'Task Created',
          `Created issue ${createdTask.id}: "${createdTask.title.slice(0, 30)}..."`,
          'success'
        );
        fetchDashboardStats();
        return createdTask;
      } catch (err) {
        addToast('Create Failed', err.message, 'error');
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [getUserById, activeProjectId, projects, addToast, fetchDashboardStats]
  );

  const updateTask = useCallback(
    async (taskId, updates) => {
      const previousTasks = tasks;
      let resolvedUpdates = { ...updates };

      if (updates.assigneeId !== undefined) {
        const u = getUserById(updates.assigneeId);
        resolvedUpdates.assignee = u ? u.name : 'Unassigned';
      }

      // Optimistic update
      setTasks((prev) =>
        prev.map((task) =>
          task.id === taskId
            ? { ...task, ...resolvedUpdates, updatedAt: new Date().toISOString() }
            : task
        )
      );

      setIsMutating(true);
      try {
        const updatedTask = await taskApi.updateTask(taskId, resolvedUpdates);
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));
        addToast('Task Updated', `Changes saved for ${taskId}`, 'info');
        fetchDashboardStats();
        return updatedTask;
      } catch (err) {
        setTasks(previousTasks);
        addToast('Update Failed', err.message, 'error');
        return null;
      } finally {
        setIsMutating(false);
      }
    },
    [tasks, getUserById, addToast, fetchDashboardStats]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      const target = tasks.find((t) => t.id === taskId);
      setIsMutating(true);
      try {
        await taskApi.deleteTask(taskId);
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
        if (selectedTaskId === taskId) {
          setSelectedTaskId(null);
        }
        setDeleteConfirmTask(null);
        addToast(
          'Task Deleted',
          `Removed issue ${taskId}${target ? ` (${target.title.slice(0, 25)})` : ''}`,
          'warning'
        );
        fetchDashboardStats();
        return true;
      } catch (err) {
        addToast('Delete Failed', err.message, 'error');
        return false;
      } finally {
        setIsMutating(false);
      }
    },
    [tasks, selectedTaskId, addToast, fetchDashboardStats]
  );

  // Move / Reorder Task (updates status in MongoDB)
  const moveTask = useCallback(
    async (taskId, targetColumnId, newIndex = null) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;

      const sourceColumnId = task.columnId;
      const isColumnChange = sourceColumnId !== targetColumnId;
      const previousTasks = tasks;

      if (targetColumnId === 'done' && isColumnChange) {
        try {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 }
          });
        } catch {
          // Fallback gracefully
        }
      }

      // Optimistic UI update for responsive Drag & Drop
      setTasks((prev) => {
        const withoutTask = prev.filter((t) => t.id !== taskId);
        const updatedTask = {
          ...task,
          columnId: targetColumnId,
          status: targetColumnId,
          updatedAt: new Date().toISOString()
        };

        if (newIndex === null || newIndex === undefined) {
          return [updatedTask, ...withoutTask];
        }

        const targetColumnTasks = withoutTask.filter((t) => t.columnId === targetColumnId);
        const otherColumnTasks = withoutTask.filter((t) => t.columnId !== targetColumnId);
        const clampedIndex = Math.max(0, Math.min(newIndex, targetColumnTasks.length));
        targetColumnTasks.splice(clampedIndex, 0, updatedTask);

        return [...otherColumnTasks, ...targetColumnTasks];
      });

      setIsMutating(true);
      try {
        const savedTask = await taskApi.updateTaskStatus(taskId, targetColumnId, newIndex);
        setTasks((prev) => prev.map((t) => (t.id === taskId ? savedTask : t)));

        if (isColumnChange) {
          const colObj = columns.find((c) => c.id === targetColumnId);
          addToast(
            'Status Changed',
            `${taskId} moved to ${colObj ? colObj.title : targetColumnId}`,
            'success'
          );
        }
        fetchDashboardStats();
      } catch (err) {
        setTasks(previousTasks);
        addToast('Status Update Failed', err.message, 'error');
      } finally {
        setIsMutating(false);
      }
    },
    [tasks, columns, addToast, fetchDashboardStats]
  );

  // Subtask management (MongoDB)
  const addSubtask = useCallback(
    async (taskId, title) => {
      if (!title?.trim()) return;
      setIsMutating(true);
      try {
        const updatedTask = await taskApi.addSubtask(taskId, title.trim());
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));
      } catch (err) {
        addToast('Subtask Error', err.message, 'error');
      } finally {
        setIsMutating(false);
      }
    },
    [addToast]
  );

  const toggleSubtask = useCallback(
    async (taskId, subtaskId) => {
      const previousTasks = tasks;
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id === taskId) {
            const updatedSubtasks = (task.subtasks || []).map((sub) =>
              sub.id === subtaskId ? { ...sub, completed: !sub.completed } : sub
            );
            return { ...task, subtasks: updatedSubtasks, updatedAt: new Date().toISOString() };
          }
          return task;
        })
      );

      try {
        const updatedTask = await taskApi.toggleSubtask(taskId, subtaskId);
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));
      } catch (err) {
        setTasks(previousTasks);
        addToast('Subtask Error', err.message, 'error');
      }
    },
    [tasks, addToast]
  );

  const deleteSubtask = useCallback(
    async (taskId, subtaskId) => {
      const previousTasks = tasks;
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id === taskId) {
            return {
              ...task,
              subtasks: (task.subtasks || []).filter((sub) => sub.id !== subtaskId),
              updatedAt: new Date().toISOString()
            };
          }
          return task;
        })
      );

      try {
        const updatedTask = await taskApi.deleteSubtask(taskId, subtaskId);
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));
      } catch (err) {
        setTasks(previousTasks);
        addToast('Subtask Error', err.message, 'error');
      }
    },
    [tasks, addToast]
  );

  // Comments management (MongoDB)
  const addComment = useCallback(
    async (taskId, text, authorName) => {
      if (!text?.trim()) return;
      const authorToUse = authorName || currentUser?.name || users[0]?.name || 'Sarah Connor';

      setIsMutating(true);
      try {
        const updatedTask = await taskApi.addComment(taskId, text.trim(), authorToUse);
        setTasks((prev) => prev.map((t) => (t.id === taskId ? updatedTask : t)));
        addToast('Comment Posted', `Added feedback to ${taskId}`, 'info');
      } catch (err) {
        addToast('Comment Error', err.message, 'error');
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, users, addToast]
  );

  // Reset to sample mock data in MongoDB
  const resetToMockData = useCallback(async () => {
    setIsMutating(true);
    try {
      const result = await taskApi.resetWorkspace();
      setTasks(result.tasks || []);
      setUsers(result.users || []);
      setProjects(result.projects || []);
      setActiveProjectId('PRJ-101');
      setSelectedTaskId(null);
      setError(null);
      addToast('Board Reset', 'Restored initial sample Jira workspace and team data in MongoDB', 'info');
      fetchDashboardStats('PRJ-101');
    } catch (err) {
      addToast('Reset Failed', err.message, 'error');
    } finally {
      setIsMutating(false);
    }
  }, [addToast, fetchDashboardStats]);

  // Filtered tasks computation (respecting activeProjectId + filters)
  const filteredTasks = useMemo(() => {
    return projectTasks.filter((task) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = task.title?.toLowerCase().includes(query);
        const matchesDesc = task.description?.toLowerCase().includes(query);
        const matchesId = task.id?.toLowerCase().includes(query);
        const matchesTags = task.tags?.some((t) => t.toLowerCase().includes(query));
        if (!matchesTitle && !matchesDesc && !matchesId && !matchesTags) {
          return false;
        }
      }

      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }

      if (typeFilter !== 'all' && task.issueType !== typeFilter) {
        return false;
      }

      if (assigneeFilter !== 'all') {
        if (assigneeFilter === 'unassigned') {
          const isUnassigned =
            !task.assigneeId ||
            task.assigneeId === 'unassigned' ||
            task.assignee === 'Unassigned' ||
            task.assigneeId === '';
          if (!isUnassigned) return false;
        } else {
          const matchedUser = users.find((u) => u.id === assigneeFilter);
          const isMatch =
            task.assigneeId === assigneeFilter ||
            task.assignee === assigneeFilter ||
            (matchedUser && (task.assignee === matchedUser.name || task.assigneeId === matchedUser.name)) ||
            (assigneeFilter === 'USR-101' && task.assigneeId === 'sarah') ||
            (assigneeFilter === 'USR-102' && task.assigneeId === 'alex') ||
            (assigneeFilter === 'USR-103' && task.assigneeId === 'david') ||
            (assigneeFilter === 'USR-104' && task.assigneeId === 'elena');
          if (!isMatch) return false;
        }
      }

      if (quickFilter === 'my_issues') {
        const activeUser = currentUser || users[0];
        const isCurrent =
          activeUser &&
          (task.assigneeId === activeUser.id ||
            task.assignee === activeUser.name ||
            (activeUser.id === 'USR-101' && task.assigneeId === 'sarah'));
        if (!isCurrent) return false;
      } else if (quickFilter === 'bugs') {
        if (task.issueType !== 'bug') return false;
      } else if (quickFilter === 'high_priority') {
        if (task.priority !== 'high' && task.priority !== 'urgent') return false;
      }

      return true;
    });
  }, [projectTasks, users, currentUser, searchQuery, priorityFilter, typeFilter, assigneeFilter, quickFilter]);

  const openCreateModal = useCallback((colId = 'todo') => {
    setCreateModalDefaultColumn(colId);
    setIsCreateModalOpen(true);
  }, []);

  const openUserModal = useCallback(() => {
    setIsUserModalOpen(true);
  }, []);

  const closeUserModal = useCallback(() => {
    setIsUserModalOpen(false);
  }, []);

  const openProjectModal = useCallback(() => {
    setIsProjectModalOpen(true);
  }, []);

  const closeProjectModal = useCallback(() => {
    setIsProjectModalOpen(false);
  }, []);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isAuthenticated) return;
      const tagName = e.target.tagName?.toLowerCase();
      const isInput = tagName === 'input' || tagName === 'textarea' || e.target.isContentEditable;

      if (e.key === 'Escape') {
        if (isProjectModalOpen) {
          setIsProjectModalOpen(false);
          return;
        }
        if (isUserModalOpen) {
          setIsUserModalOpen(false);
          return;
        }
        if (deleteConfirmTask) {
          setDeleteConfirmTask(null);
          return;
        }
        if (selectedTaskId) {
          setSelectedTaskId(null);
          return;
        }
        if (isCreateModalOpen) {
          setIsCreateModalOpen(false);
          return;
        }
      }

      if (isInput) return;

      if ((e.key === 'c' || e.key === 'C') && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        openCreateModal('todo');
      } else if (e.key === '/' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        const searchInput = document.getElementById('board-search-input');
        if (searchInput) searchInput.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isAuthenticated,
    selectedTaskId,
    isCreateModalOpen,
    isUserModalOpen,
    isProjectModalOpen,
    deleteConfirmTask,
    openCreateModal
  ]);

  const value = {
    theme,
    toggleTheme,
    isSidebarCollapsed,
    toggleSidebar,
    columns,
    projects,
    activeProjectId,
    setActiveProjectId,
    activeProject,
    createProject,
    updateProject,
    deleteProject,
    isProjectModalOpen,
    setIsProjectModalOpen,
    openProjectModal,
    closeProjectModal,
    tasks: projectTasks,
    allTasks: tasks,
    dashboardStats,
    fetchDashboardStats,
    users,
    isLoading,
    isMutating,
    error,
    retryFetch: () => fetchWorkspaceData(),
    setUsers,
    getUserById,
    addUser,
    updateUser,
    deleteUser,
    filteredTasks,
    searchQuery,
    setSearchQuery,
    priorityFilter,
    setPriorityFilter,
    typeFilter,
    setTypeFilter,
    assigneeFilter,
    setAssigneeFilter,
    quickFilter,
    setQuickFilter,
    activeView,
    setActiveView,
    selectedTask,
    setSelectedTask,
    isCreateModalOpen,
    setIsCreateModalOpen,
    createModalDefaultColumn,
    openCreateModal,
    deleteConfirmTask,
    setDeleteConfirmTask,
    isUserModalOpen,
    setIsUserModalOpen,
    openUserModal,
    closeUserModal,
    draggingTaskId,
    setDraggingTaskId,
    dragOverColumnId,
    setDragOverColumnId,
    dragOverTargetIndex,
    setDragOverTargetIndex,
    toasts,
    addToast,
    removeToast,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    addSubtask,
    toggleSubtask,
    deleteSubtask,
    addComment,
    resetToMockData
  };

  return <BoardContext.Provider value={value}>{children}</BoardContext.Provider>;
};

export const useBoard = () => {
  const context = useContext(BoardContext);
  if (!context) {
    throw new Error('useBoard must be used within a BoardProvider');
  }
  return context;
};
