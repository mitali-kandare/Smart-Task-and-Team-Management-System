import { useEffect, useMemo, useState } from 'react';
import { projects } from '../api';
import { useAuth } from '../auth/AuthContext';
import ProjectCard from '../components/ProjectCard';
import { useToast } from '../components/ToastContext';

export default function Dashboard() {
  const { token } = useAuth();
  const { showSuccess, showError } = useToast();
  const [projectList, setProjectList] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [editingProject, setEditingProject] = useState(null);
  const [error, setError] = useState('');

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await projects.list(token, query);
      setProjectList(data);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await projects.create(token, newProject);
      setNewProject({ name: '', description: '' });
      showSuccess('Project created successfully');
      fetchProjects();
    } catch (err) {
      setError(err.message);
      showError(err.message || 'Failed to create project');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await projects.remove(token, id);
      showSuccess('Project deleted');
      fetchProjects();
    } catch (err) {
      showError(err.message || 'Failed to delete project');
    }
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    try {
      await projects.update(token, editingProject.id, editingProject);
      setEditingProject(null);
      showSuccess('Project updated successfully');
      fetchProjects();
    } catch (err) {
      showError(err.message || 'Failed to update project');
    }
  };

  const handleSearch = async (event) => {
    event.preventDefault();
    fetchProjects();
  };

  const stats = useMemo(() => {
    const total = projectList.length;
    const active = projectList.filter((project) => (project.status || 'Active') === 'Active').length;
    const completed = projectList.filter((project) => project.status === 'Completed').length;
    const onHold = projectList.filter((project) => project.status === 'On Hold').length;
    return { total, active, completed, onHold };
  }, [projectList]);

  const totalVal = stats.total || 1;
  const activePct = Math.round((stats.active / totalVal) * 100);
  const completedPct = Math.round((stats.completed / totalVal) * 100);
  const onHoldPct = Math.round((stats.onHold / totalVal) * 100);

  return (
    <div className="page dashboard-page">
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Manage projects, tasks, and due dates from one workspace.</p>
        </div>
      </div>

      <section className="panel" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', alignItems: 'center' }}>
        <div>
          <h2>Project Statistics</h2>
          <p style={{ opacity: 0.8, fontSize: '0.9rem', marginBottom: '16px' }}>Status breakdown of all workspace projects</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                <span>🟢 Active ({stats.active})</span>
                <span>{activePct}%</span>
              </div>
              <div style={{ background: 'var(--border-color)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ background: '#10b981', height: '100%', width: `${stats.total ? activePct : 0}%`, transition: 'width 0.3s ease' }}></div>
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                <span>🔵 Completed ({stats.completed})</span>
                <span>{completedPct}%</span>
              </div>
              <div style={{ background: 'var(--border-color)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ background: '#3b82f6', height: '100%', width: `${stats.total ? completedPct : 0}%`, transition: 'width 0.3s ease' }}></div>
              </div>
            </div>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.9rem', fontWeight: 600 }}>
                <span>🟡 On Hold ({stats.onHold})</span>
                <span>{onHoldPct}%</span>
              </div>
              <div style={{ background: 'var(--border-color)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ background: '#f59e0b', height: '100%', width: `${stats.total ? onHoldPct : 0}%`, transition: 'width 0.3s ease' }}></div>
              </div>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <svg width="180" height="180" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="transparent" stroke="var(--border-color)" strokeWidth="10" />
            {stats.total > 0 ? (
              <>
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="10"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * activePct) / 100}
                  transform="rotate(-90 50 50)"
                  strokeLinecap="round"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#3b82f6"
                  strokeWidth="10"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * completedPct) / 100}
                  transform={`rotate(${-90 + (360 * activePct) / 100} 50 50)`}
                  strokeLinecap="round"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#f59e0b"
                  strokeWidth="10"
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * onHoldPct) / 100}
                  transform={`rotate(${-90 + (360 * (activePct + completedPct)) / 100} 50 50)`}
                  strokeLinecap="round"
                />
              </>
            ) : null}
            <text x="50" y="47" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: '12px', fontWeight: 'bold', fill: 'var(--text-color)' }}>
              {stats.total}
            </text>
            <text x="50" y="60" textAnchor="middle" dominantBaseline="middle" style={{ fontSize: '6px', fill: 'var(--text-color)', opacity: 0.8 }}>
              Projects
            </text>
          </svg>
        </div>
      </section>

      <section className="panel">
        <form className="search-form" onSubmit={handleSearch}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search projects" />
          <button type="submit">Search</button>
        </form>
        <div className="grid" style={{ marginTop: '20px', display: 'grid', gap: '16px' }}>
          {loading ? (
            <div>Loading projects...</div>
          ) : (
            projectList.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onEdit={(p) => setEditingProject(p)}
                onDelete={handleDelete}
              />
            ))
          )}
          {!loading && projectList.length === 0 && <div className="empty-state">No projects found.</div>}
        </div>
      </section>

      <section className="panel">
        <h2>Create Project</h2>
        {error && <div className="error-message">{error}</div>}
        <form className="project-form" onSubmit={handleCreate}>
          <label>
            Name
            <input
              value={newProject.name}
              onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={newProject.description}
              onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
            />
          </label>
          <button type="submit">Create Project</button>
        </form>
      </section>

      {editingProject && (
        <div className="modal-overlay" onClick={() => setEditingProject(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Project</h2>
            <form className="project-form" onSubmit={handleUpdate} style={{ marginTop: '16px' }}>
              <label>
                Project Name
                <input
                  value={editingProject.name}
                  onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Description
                <textarea
                  value={editingProject.description || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                />
              </label>
              <label>
                Status
                <select
                  value={editingProject.status || 'Active'}
                  onChange={(e) => setEditingProject({ ...editingProject, status: e.target.value })}
                >
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="On Hold">On Hold</option>
                </select>
              </label>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" className="secondary" onClick={() => setEditingProject(null)}>
                  Cancel
                </button>
                <button type="submit">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
