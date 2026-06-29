import { useEffect, useState } from 'react';
import { projects } from '../api';
import { useAuth } from '../auth/AuthContext';
import ProjectCard from '../components/ProjectCard';
import { useToast } from '../components/ToastContext';

export default function Projects() {
  const { token, user } = useAuth();
  const { showSuccess, showError } = useToast();
  const [projectList, setProjectList] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [editingProject, setEditingProject] = useState(null);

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

  const handleSearch = async (event) => {
    event.preventDefault();
    fetchProjects();
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await projects.create(token, newProject);
      setNewProject({ name: '', description: '' });
      setShowCreate(false);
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

  return (
    <div className="page projects-page">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p>Projects created by {user?.name || 'you'}</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)}>
          {showCreate ? 'Close Form' : '+ New Project'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showCreate && (
        <section className="panel">
          <h2>Create New Project</h2>
          <form className="project-form" onSubmit={handleCreate}>
            <label>
              Project Name
              <input
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="Enter project name"
                required
              />
            </label>
            <label>
              Description
              <textarea
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                placeholder="Enter project description"
              />
            </label>
            <button type="submit">Create Project</button>
          </form>
        </section>
      )}

      <section className="panel">
        <form className="search-form" onSubmit={handleSearch}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search created projects..."
          />
          <button type="submit">Search</button>
        </form>

        <div className="grid" style={{ marginTop: '20px', display: 'grid', gap: '16px' }}>
          {loading ? (
            <div>Loading created projects...</div>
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
          {!loading && projectList.length === 0 && (
            <div className="empty-state">No projects found for this account.</div>
          )}
        </div>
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
