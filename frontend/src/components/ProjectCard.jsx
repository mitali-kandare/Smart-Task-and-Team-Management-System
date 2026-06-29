import { Link } from 'react-router-dom';

export default function ProjectCard({ project, onEdit, onDelete }) {
  const createdDate = project.created_at ? new Date(project.created_at).toLocaleDateString() : null;
  return (
    <div className="project-card" style={{ flexDirection: 'column', gap: '14px' }}>
      <Link to={`/projects/${project.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', justifyContent: 'space-between', gap: '20px' }}>
        <div>
          <h3 style={{ margin: '0 0 6px 0' }}>{project.name}</h3>
          <p style={{ margin: 0, opacity: 0.8 }}>{project.description || 'No description provided.'}</p>
        </div>
        <div className="project-meta">
          <span>{project.status}</span>
          <span>{project.taskCount || 0} tasks</span>
          {createdDate && <span>Created: {createdDate}</span>}
        </div>
      </Link>
      {(onEdit || onDelete) && (
        <div className="project-actions" style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
          {onEdit && (
            <button
              type="button"
              className="secondary"
              style={{ padding: '6px 12px', fontSize: '0.85rem' }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit(project);
              }}
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="danger"
              style={{ padding: '6px 12px', fontSize: '0.85rem' }}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete(project.id);
              }}
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
