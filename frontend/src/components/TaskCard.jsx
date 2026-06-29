export default function TaskCard({ task, onDelete, onUpdate }) {
  return (
    <div className="task-card">
      <div className="task-row">
        <div>
          <h4>{task.title}</h4>
          <p>{task.description || 'No details'}</p>
        </div>
        <div className="task-badges">
          <span>{task.status}</span>
          <span>{task.priority}</span>
        </div>
      </div>
      <div className="task-row small">
        <span>{task.assigned_name ? `Assigned to ${task.assigned_name}` : 'Unassigned'}</span>
        <span>{task.due_date ? `Due ${task.due_date}` : 'No due date'}</span>
      </div>
      <div className="task-actions">
        <button type="button" onClick={() => onUpdate(task)}>Edit</button>
        <button type="button" className="danger" onClick={() => onDelete(task.id)}>Delete</button>
      </div>
    </div>
  );
}
