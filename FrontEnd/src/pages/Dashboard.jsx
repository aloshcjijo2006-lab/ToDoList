import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskAPI } from '../services/api';
import { Navbar } from '../components/Navbar';
import { TaskInput } from '../components/TaskInput';
import { TaskList } from '../components/TaskList';
import { Toast } from '../components/Toast';
import '../styles/dashboard.css';
import '../styles/task.css';

export const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Fetch tasks on mount
  const fetchTasks = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await taskAPI.getTasks();
      setTasks(data);
    } catch (err) {
      showToast(err.message || 'Failed to load tasks.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());

  // Task Handlers with Optimistic Updates
  const handleAddTask = async (title) => {
    try {
      const newTask = await taskAPI.createTask(title);
      setTasks((prev) => [newTask, ...prev]);
    } catch (err) {
      showToast(err.message || 'Failed to create task.', 'error');
      throw err;
    }
  };

  const handleToggleTask = async (id, newStatus) => {
    // Optimistic Update
    const previousTasks = [...tasks];
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, is_completed: newStatus, completed_at: newStatus ? new Date().toISOString() : null }
          : t
      )
    );

    try {
      const updatedTask = await taskAPI.updateTask(id, { is_completed: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
    } catch (err) {
      // Revert on error
      setTasks(previousTasks);
      showToast(err.message || 'Failed to update task completion.', 'error');
    }
  };

  const handleUpdateTitle = async (id, newTitle) => {
    const previousTasks = [...tasks];
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, title: newTitle } : t))
    );

    try {
      const updatedTask = await taskAPI.updateTask(id, { title: newTitle });
      setTasks((prev) => prev.map((t) => (t.id === id ? updatedTask : t)));
    } catch (err) {
      setTasks(previousTasks);
      showToast(err.message || 'Failed to update task title.', 'error');
    }
  };

  const handleDeleteTask = async (id) => {
    const previousTasks = [...tasks];
    setTasks((prev) => prev.filter((t) => t.id !== id));

    try {
      await taskAPI.deleteTask(id);
    } catch (err) {
      setTasks(previousTasks);
      showToast(err.message || 'Failed to delete task.', 'error');
    }
  };

  const activeCount = tasks.filter((t) => !t.is_completed).length;
  const completedCount = tasks.filter((t) => t.is_completed).length;

  return (
    <div className="app-container">
      <Navbar />

      <main className="main-content">
        <div className="content-wrapper">
          {/* Greeting & Date Header */}
          <header className="dashboard-header fade-in">
            <p className="greeting-date">{formattedDate}</p>
            <h1 className="greeting-title">
              {getGreeting()}, {user?.first_name || user?.username || 'there'}.
            </h1>
            <div className="task-stats-bar">
              <span className={`stat-pill ${activeCount > 0 ? 'active' : ''}`}>
                {activeCount === 1 ? '1 task remaining' : `${activeCount} tasks remaining`}
              </span>
              {completedCount > 0 && (
                <span className="stat-pill">
                  {completedCount} completed
                </span>
              )}
            </div>
          </header>

          {/* Task Input */}
          <div className="task-input-section fade-in">
            <TaskInput onAddTask={handleAddTask} disabled={isLoading} />
          </div>

          {/* Task List */}
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
              Loading your tasks...
            </div>
          ) : (
            <TaskList
              tasks={tasks}
              onToggle={handleToggleTask}
              onUpdateTitle={handleUpdateTitle}
              onDelete={handleDeleteTask}
            />
          )}
        </div>
      </main>

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};
