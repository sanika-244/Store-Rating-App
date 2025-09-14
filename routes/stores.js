const express = require('express');
const pool = require('../config/database');
const { authenticateToken, requireUserOrAdmin } = require('../middleware/auth');

const router = express.Router();

// Get all stores with ratings
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const userId = req.user.id;

    let query = `
      SELECT 
        s.id,
        s.name,
        s.email,
        s.address,
        s.created_at,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as total_ratings,
        u_rating.rating as user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN ratings u_rating ON s.id = u_rating.store_id AND u_rating.user_id = ?
    `;

    const queryParams = [userId];

    // Add search filter
    if (search) {
      query += ` WHERE (s.name LIKE ? OR s.address LIKE ?)`;
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    query += ` GROUP BY s.id, s.name, s.email, s.address, s.created_at, u_rating.rating`;

    // Add sorting
    const allowedSortFields = ['name', 'address', 'average_rating', 'created_at'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    
    query += ` ORDER BY ${sortField} ${order}`;

    const [result] = await pool.execute(query, queryParams);

    const stores = result.map(store => ({
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(1),
      total_ratings: parseInt(store.total_ratings),
      user_rating: store.user_rating || null
    }));

    res.json({ stores });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get store by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [result] = await pool.execute(`
      SELECT 
        s.id,
        s.name,
        s.email,
        s.address,
        s.created_at,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as total_ratings,
        u_rating.rating as user_rating
      FROM stores s
      LEFT JOIN ratings r ON s.id = r.store_id
      LEFT JOIN ratings u_rating ON s.id = u_rating.store_id AND u_rating.user_id = ?
      WHERE s.id = ?
      GROUP BY s.id, s.name, s.email, s.address, s.created_at, u_rating.rating
    `, [userId, id]);

    if (result.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const store = result[0];
    const storeData = {
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(1),
      total_ratings: parseInt(store.total_ratings),
      user_rating: store.user_rating || null
    };

    res.json({ store: storeData });
  } catch (error) {
    console.error('Get store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
