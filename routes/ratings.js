const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireUserOrAdmin } = require('../middleware/auth');
const { validateRating } = require('../middleware/validation');

const router = express.Router();

// Submit or update rating for a store
router.post('/:storeId', authenticateToken, requireUserOrAdmin, validateRating, async (req, res) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    // Check if store exists
    const [storeResult] = await pool.execute(
      'SELECT id FROM stores WHERE id = ?',
      [storeId]
    );

    if (storeResult.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    // Check if user already rated this store
    const [existingRating] = await pool.execute(
      'SELECT id, rating FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (existingRating.length > 0) {
      // Update existing rating
      await pool.execute(
        'UPDATE ratings SET rating = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND store_id = ?',
        [rating, userId, storeId]
      );

      res.json({ 
        message: 'Rating updated successfully',
        rating: {
          user_id: userId,
          store_id: parseInt(storeId),
          rating: rating
        }
      });
    } else {
      // Create new rating
      const [result] = await pool.execute(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
        [userId, storeId, rating]
      );

      res.status(201).json({ 
        message: 'Rating submitted successfully',
        rating: {
          id: result.insertId,
          user_id: userId,
          store_id: parseInt(storeId),
          rating: rating
        }
      });
    }
  } catch (error) {
    console.error('Rating submission error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get user's ratings
router.get('/my-ratings', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const { sortBy = 'created_at', sortOrder = 'desc' } = req.query;

    const allowedSortFields = ['rating', 'created_at', 'store_name'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    let orderBy = '';
    if (sortField === 'store_name') {
      orderBy = `ORDER BY s.name ${order}`;
    } else {
      orderBy = `ORDER BY r.${sortField} ${order}`;
    }

    const [result] = await pool.execute(`
      SELECT 
        r.id,
        r.rating,
        r.created_at,
        r.updated_at,
        s.id as store_id,
        s.name as store_name,
        s.address as store_address
      FROM ratings r
      JOIN stores s ON r.store_id = s.id
      WHERE r.user_id = ?
      ${orderBy}
    `, [userId]);

    res.json({ ratings: result });
  } catch (error) {
    console.error('Get user ratings error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete user's rating for a store
router.delete('/:storeId', authenticateToken, requireUserOrAdmin, async (req, res) => {
  try {
    const { storeId } = req.params;
    const userId = req.user.id;

    const [result] = await pool.execute(
      'DELETE FROM ratings WHERE user_id = ? AND store_id = ?',
      [userId, storeId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Rating not found' });
    }

    res.json({ message: 'Rating deleted successfully' });
  } catch (error) {
    console.error('Delete rating error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
