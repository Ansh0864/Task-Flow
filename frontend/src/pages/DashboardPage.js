import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../api/tasks';
import TaskModal from '../components/TaskModal';
import AdminUsersPanel from '../components/AdminUsersPanel';

const STATUSES = ['pending', 'in_progress', 'completed', 'cancelled'];
const PRIORITIES = ['low', 'medium', 'high'];

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [toast, setToast] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterPriority) params.priority = filterPriority;
      const { data } = await tasksAPI.getAll(params);
      setTasks(data.data);
      setTotal(data.meta?.total || data.data.length);
    } catch {
      showToast('Failed to load tasks', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, filterPriority]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleSave = async (formData, taskId) => {
    try {
      if (taskId) {
        await tasksAPI.update(taskId, formData);
        showToast('Task updated successfully');
      } else {
        await tasksAPI.create(formData);
        showToast('Task created successfully');
      }
      fetchTasks();
      setModalOpen(false);
      setEditTask(null);
    } catch (err) {
      const msg = err.response?.data?.errors?.map(e => e.message).join(', ')
        || err.response?.data?.message || 'Failed to save task';
      showToast(msg, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    setDeletingId(id);
    try {
      await tasksAPI.delete(id);
      showToast('Task deleted');
      fetchTasks();
    } catch {
      showToast('Failed to delete task', 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusToggle = async (task) => {
    const next = {
      pending: 'in_progress',
      in_progress: 'completed',
      completed: 'pending',
      cancelled: 'pending',
    }[task.status];
    try {
      await tasksAPI.update(task.id, { status: next });
      fetchTasks();
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => t.status === 'pending').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    completed: tasks.filter(t => t.status === 'completed').length,
  };

  return (
    <div className="dashboard">
      {/* Topbar */}
      <header className="topbar">
        <div className="topbar-brand">
          <div className="topbar-logo">✦</div>
          <span className="topbar-name">TaskFlow</span>
        </div>
        <div className="topbar-right">
          <div className="user-chip">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <span>{user?.name}</span>
            <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={logout}>Sign out</button>
        </div>
      </header>

      {/* Body */}
      <main className="dashboard-body">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-label">Total</div>
            <div className="stat-value stat-total">{total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Pending</div>
            <div className="stat-value stat-pending">{stats.pending}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">In Progress</div>
            <div className="stat-value stat-progress">{stats.in_progress}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Completed</div>
            <div className="stat-value stat-done">{stats.completed}</div>
          </div>
        </div>

        {/* Header + New Task */}
        <div className="section-header">
          <h2>
            {user?.role === 'admin' ? 'All Tasks' : 'My Tasks'}
            <span style={{ color: 'var(--muted)', fontWeight: 400, fontSize: 14, marginLeft: 10 }}>
              {total} task{total !== 1 ? 's' : ''}
            </span>
          </h2>
          <button className="btn btn-primary" style={{ width: 'auto' }}
            onClick={() => { setEditTask(null); setModalOpen(true); }}>
            + New Task
          </button>
        </div>

        {/* Filters */}
        <div className="filters">
          <select className="filter-select" value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            {STATUSES.map(s => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
          <select className="filter-select" value={filterPriority}
            onChange={e => setFilterPriority(e.target.value)}>
            <option value="">All Priorities</option>
            {PRIORITIES.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          {(filterStatus || filterPriority) && (
            <button className="btn btn-secondary btn-sm"
              onClick={() => { setFilterStatus(''); setFilterPriority(''); }}>
              Clear filters
            </button>
          )}
        </div>

        {/* Task list */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
            <div className="spinner" />
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No tasks yet</h3>
            <p>Create your first task to get started</p>
            <button className="btn btn-primary" style={{ width: 'auto', marginTop: 20 }}
              onClick={() => { setEditTask(null); setModalOpen(true); }}>
              + Create task
            </button>
          </div>
        ) : (
          <div className="tasks-grid">
            {tasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                isAdmin={user?.role === 'admin'}
                onEdit={() => { setEditTask(task); setModalOpen(true); }}
                onDelete={() => handleDelete(task.id)}
                onStatusToggle={() => handleStatusToggle(task)}
                deleting={deletingId === task.id}
              />
            ))}
          </div>
        )}
      </main>

      {/* Admin: Users panel */}
      {user?.role === 'admin' && <AdminUsersPanel />}

      {/* Modal */}
      {modalOpen && (
        <TaskModal
          task={editTask}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditTask(null); }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? '✓' : '⚠'} {toast.message}
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, isAdmin, onEdit, onDelete, onStatusToggle, deleting }) {
  return (
    <div className="task-card">
      <button className="priority-dot-btn" onClick={onStatusToggle} title="Click to advance status">
        <div className={`task-priority-dot priority-${task.priority}`} />
      </button>
      <div className="task-info">
        <div className="task-title">{task.title}</div>
        {task.description && (
          <div className="task-description">{task.description}</div>
        )}
        <div className="task-meta">
          <span className={`status-badge status-${task.status}`}>
            {task.status.replace('_', ' ')}
          </span>
          <span className={`priority-label priority-text-${task.priority}`}>
            {task.priority}
          </span>
          {task.due_date && (
            <span className="task-date">
              📅 {new Date(task.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          )}
          {isAdmin && task.user_name && (
            <span className="task-owner">👤 {task.user_name}</span>
          )}
        </div>
      </div>
      <div className="task-actions">
        <button className="btn btn-secondary btn-sm" onClick={onEdit}>Edit</button>
        <button className="btn btn-danger btn-sm" onClick={onDelete} disabled={deleting}>
          {deleting ? '…' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
