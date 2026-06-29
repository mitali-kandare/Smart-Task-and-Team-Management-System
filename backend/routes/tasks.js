const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const projectId = req.query.projectId;
    const [tasks] = await db.execute(
      `SELECT t.id, t.title, t.description, t.status, t.priority, t.due_date, t.assigned_to, u.name AS assigned_name
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assigned_to
       WHERE t.user_id = ? ${projectId ? 'AND t.project_id = ?' : ''}
       ORDER BY t.due_date IS NULL, t.due_date ASC`,
      projectId ? [req.user.id, projectId] : [req.user.id]
    );
    res.json(tasks);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load tasks' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { title, description, projectId, assignedTo, status, priority, dueDate } = req.body;
    if (!title || !projectId) {
      return res.status(400).json({ message: 'Title and project are required' });
    }
    const [result] = await db.execute(
      `INSERT INTO tasks (user_id, project_id, title, description, assigned_to, status, priority, due_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        projectId,
        title,
        description || '',
        assignedTo || null,
        status || 'Todo',
        priority || 'Medium',
        dueDate || null,
      ]
    );
    res.status(201).json({ id: result.insertId, title, description, projectId, assignedTo, status: status || 'Todo', priority: priority || 'Medium', dueDate });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to create task' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const taskId = req.params.id;
    const { title, description, assignedTo, status, priority, dueDate } = req.body;
    await db.execute(
      `UPDATE tasks SET title = ?, description = ?, assigned_to = ?, status = ?, priority = ?, due_date = ?
       WHERE id = ? AND user_id = ?`,
      [title, description || '', assignedTo || null, status || 'Todo', priority || 'Medium', dueDate || null, taskId, req.user.id]
    );
    res.json({ message: 'Task updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to update task' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const taskId = req.params.id;
    await db.execute('DELETE FROM tasks WHERE id = ? AND user_id = ?', [taskId, req.user.id]);
    res.json({ message: 'Task deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to delete task' });
  }
});

module.exports = router;
