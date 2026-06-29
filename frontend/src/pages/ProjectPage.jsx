import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { auth, projects, tasks } from '../api';
import { useAuth } from '../auth/AuthContext';
import TaskCard from '../components/TaskCard';
import { useToast } from '../components/ToastContext';

export default function ProjectPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const { showSuccess, showError } = useToast();
  const [project, setProject] = useState(null);
  const [taskList, setTaskList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: 'Todo', priority: 'Medium', dueDate: '', assignedTo: '' });
  const [editingTask, setEditingTask] = useState(null);

  const loadProject = async () => {
    setLoading(true);
    try {
      const data = await projects.get(token, id);
      setProject(data);
      const tasksData = await tasks.list(token, id);
      setTaskList(tasksData);
      const usersData = await auth.users(token).catch(() => []);
      setUsersList(usersData);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  const handleAddTask = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await tasks.create(token, {
        title: form.title,
        description: form.description,
        projectId: id,
        assignedTo: form.assignedTo || null,
        status: form.status,
        priority: form.priority,
        dueDate: form.dueDate || null,
      });
      setForm({ title: '', description: '', status: 'Todo', priority: 'Medium', dueDate: '', assignedTo: '' });
      showSuccess('Task added successfully');
      loadProject();
    } catch (err) {
      setError(err.message);
      showError(err.message || 'Failed to add task');
    }
  };

  const handleTaskDelete = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await tasks.remove(token, taskId);
      showSuccess('Task deleted');
      loadProject();
    } catch (err) {
      showError(err.message || 'Failed to delete task');
    }
  };

  const handleSaveEditedTask = async (event) => {
    event.preventDefault();
    try {
      await tasks.update(token, editingTask.id, {
        title: editingTask.title,
        description: editingTask.description,
        assignedTo: editingTask.assignedTo || editingTask.assigned_to || null,
        status: editingTask.status,
        priority: editingTask.priority,
        dueDate: editingTask.dueDate || editingTask.due_date || null,
      });
      setEditingTask(null);
      showSuccess('Task updated successfully');
      loadProject();
    } catch (err) {
      showError(err.message || 'Failed to update task');
    }
  };

  const statusCounts = useMemo(() => {
    return taskList.reduce(
      (acc, item) => {
        acc[item.status] = (acc[item.status] || 0) + 1;
        return acc;
      },
      { Todo: 0, 'In Progress': 0, Done: 0 }
    );
  }, [taskList]);

  if (loading) return <div className="page">Loading project...</div>;

  return (
    <div className="page project-page">
      <div className="page-header">
        <div>
          <h1>{project?.name || 'Project detail'}</h1>
          <p>{project?.description}</p>
        </div>
        <div className="stats">
          <div>{statusCounts.Todo} Todo</div>
          <div>{statusCounts['In Progress']} In progress</div>
          <div>{statusCounts.Done} Done</div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <section className="panel">
        <h2>Create Task</h2>
        <form className="task-form" onSubmit={handleAddTask}>
          <label>
            Title
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          </label>
          <label>
            Description
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          <div className="form-row">
            <label>
              Status
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option>Todo</option>
                <option>In Progress</option>
                <option>Done</option>
              </select>
            </label>
            <label>
              Priority
              <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </label>
          </div>
          <div className="form-row">
            <label>
              Due date
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </label>
            <label>
              Assign to user
              <select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })}>
                <option value="">Unassigned</option>
                {usersList.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.email})
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button type="submit">Add task</button>
        </form>
      </section>

      <section className="panel">
        <h2>Tasks</h2>
        {taskList.length === 0 ? (
          <div className="empty-state">No tasks yet for this project.</div>
        ) : (
          <div className="task-list" style={{ display: 'grid', gap: '16px' }}>
            {taskList.map((task) => (
              <TaskCard key={task.id} task={task} onDelete={handleTaskDelete} onUpdate={(t) => setEditingTask(t)} />
            ))}
          </div>
        )}
      </section>

      {editingTask && (
        <div className="modal-overlay" onClick={() => setEditingTask(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Task</h2>
            <form className="task-form" onSubmit={handleSaveEditedTask} style={{ marginTop: '16px' }}>
              <label>
                Title
                <input
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  value={editingTask.description || ''}
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                />
              </label>
              <div className="form-row">
                <label>
                  Status
                  <select
                    value={editingTask.status}
                    onChange={(e) => setEditingTask({ ...editingTask, status: e.target.value })}
                  >
                    <option>Todo</option>
                    <option>In Progress</option>
                    <option>Done</option>
                  </select>
                </label>
                <label>
                  Priority
                  <select
                    value={editingTask.priority}
                    onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value })}
                  >
                    <option>Low</option>
                    <option>Medium</option>
                    <option>High</option>
                  </select>
                </label>
              </div>
              <div className="form-row">
                <label>
                  Due date
                  <input
                    type="date"
                    value={editingTask.dueDate || (editingTask.due_date ? editingTask.due_date.split('T')[0] : '')}
                    onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                  />
                </label>
                <label>
                  Assign to user
                  <select
                    value={editingTask.assignedTo !== undefined ? editingTask.assignedTo : (editingTask.assigned_to || '')}
                    onChange={(e) => setEditingTask({ ...editingTask, assignedTo: e.target.value })}
                  >
                    <option value="">Unassigned</option>
                    {usersList.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" className="secondary" onClick={() => setEditingTask(null)}>
                  Cancel
                </button>
                <button type="submit">Save Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
