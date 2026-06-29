const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const search = req.query.search || '';
    const likeTerm = `%${search}%`;

    const [projects] = await db.execute(
      `SELECT p.id, p.name, p.description, p.status, p.created_at,
        COUNT(t.id) AS taskCount,
        SUM(t.status = 'Done') AS doneCount
       FROM projects p
       LEFT JOIN tasks t ON t.project_id = p.id
       WHERE p.user_id = ? AND (p.name LIKE ? OR p.description LIKE ?)
       GROUP BY p.id
       ORDER BY p.created_at DESC`,
      [req.user.id, likeTerm, likeTerm]
    );
    res.json(projects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load projects' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, description, status } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Project name is required' });
    }
    const [result] = await db.execute(
      'INSERT INTO projects (user_id, name, description, status) VALUES (?, ?, ?, ?)',
      [req.user.id, name, description || '', status || 'Active']
    );
    res.status(201).json({ id: result.insertId, name, description, status: status || 'Active' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to create project' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const projectId = req.params.id;
    const [rows] = await db.execute(
      'SELECT id, name, description, status, created_at FROM projects WHERE id = ? AND user_id = ?',
      [projectId, req.user.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load project' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const projectId = req.params.id;
    const { name, description, status } = req.body;
    await db.execute(
      'UPDATE projects SET name = ?, description = ?, status = ? WHERE id = ? AND user_id = ?',
      [name, description || '', status || 'Active', projectId, req.user.id]
    );
    res.json({ message: 'Project updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to update project' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const projectId = req.params.id;
    await db.execute('DELETE FROM tasks WHERE project_id = ?', [projectId]);
    await db.execute('DELETE FROM projects WHERE id = ? AND user_id = ?', [projectId, req.user.id]);
    res.json({ message: 'Project deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to delete project' });
  }
});

module.exports = router;
