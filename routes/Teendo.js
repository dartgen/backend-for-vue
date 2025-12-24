import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { getConnection } from '../db.js';
import mssql from 'mssql';

const router = Router();

// GET: Get all tasks for the logged-in user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const pool = await getConnection();
    const result = await pool.request()
      .input('userId', mssql.Int, req.user.id) // Get ID securely from token
      .query('SELECT * FROM Teendo WHERE FelhasznaloId = @userId ORDER BY LetrehozasDatum DESC');
    
    res.json(result.recordset);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// POST: Add a new task
router.post('/', authenticateToken, async (req, res) => {
  const { text } = req.body; // Expecting { "text": "Buy milk" }
  
  if (!text) return res.status(400).send('Text is required');

  try {
    const pool = await getConnection();
    const result = await pool.request()
      .input('userId', mssql.Int, req.user.id)
      .input('text', mssql.NVarChar, text)
      // Insert and immediately get back the new ID
      .query('INSERT INTO Teendo (FelhasznaloId, Szoveg) VALUES (@userId, @text); SELECT SCOPE_IDENTITY() AS Id;');

    res.status(201).json({ id: result.recordset[0].Id, text, done: false });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// DELETE: Delete a task
router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const pool = await getConnection();
    await pool.request()
      .input('id', mssql.Int, id)
      .input('userId', mssql.Int, req.user.id) // Ensure they own the task!
      .query('DELETE FROM Teendo WHERE Id = @id AND FelhasznaloId = @userId');

    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

export default router;