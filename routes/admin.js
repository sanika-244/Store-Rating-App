const express = require('express');
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateUserRegistration, validateStoreCreation, validateUserUpdate } = require('../middleware/validation');

const router = express.Router();

// Get dashboard statistics
router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [usersCount, storesCount, ratingsCount] = await Promise.all([
      pool.execute('SELECT COUNT(*) as count FROM users'),
      pool.execute('SELECT COUNT(*) as count FROM stores'),
      pool.execute('SELECT COUNT(*) as count FROM ratings')
    ]);

    res.json({
      statistics: {
        totalUsers: parseInt(usersCount[0][0].count),
        totalStores: parseInt(storesCount[0][0].count),
        totalRatings: parseInt(ratingsCount[0][0].count)
      }
    });
  } catch (error) {
    console.error('Dashboard statistics error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all users with filtering and sorting
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { 
      search, 
      role, 
      sortBy = 'name', 
      sortOrder = 'asc',
      page = 1,
      limit = 10
    } = req.query;

    let query = `
      SELECT 
        u.id,
        u.name,
        u.email,
        u.address,
        u.role,
        u.created_at,
        COALESCE(AVG(r.rating), 0) as average_rating
      FROM users u
      LEFT JOIN ratings r ON u.id = r.user_id
    `;

    const queryParams = [];
    const conditions = [];

    // Add search filter
    if (search) {
      conditions.push(`(u.name LIKE ? OR u.email LIKE ? OR u.address LIKE ?)`);
      queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    // Add role filter
    if (role) {
      conditions.push(`u.role = ?`);
      queryParams.push(role);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    query += ` GROUP BY u.id, u.name, u.email, u.address, u.role, u.created_at`;

    // Add sorting
    const allowedSortFields = ['name', 'email', 'address', 'role', 'created_at', 'average_rating'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    
    query += ` ORDER BY ${sortField} ${order}`;

    // Add pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), offset);

    const [result] = await pool.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as count FROM users u';
    const countParams = [];

    if (search) {
      countQuery += ` WHERE (u.name LIKE ? OR u.email LIKE ? OR u.address LIKE ?)`;
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (role) {
      countQuery += countParams.length === 0 ? ' WHERE' : ' AND';
      countQuery += ` u.role = ?`;
      countParams.push(role);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const totalCount = parseInt(countResult[0].count);

    const users = result.map(user => ({
      ...user,
      average_rating: parseFloat(user.average_rating).toFixed(1)
    }));

    res.json({
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Get all stores with filtering and sorting
router.get('/stores', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { 
      search, 
      sortBy = 'name', 
      sortOrder = 'asc',
      page = 1,
      limit = 10
    } = req.query;

    let query = `
      SELECT 
        s.id,
        s.name,
        s.email,
        s.address,
        s.created_at,
        u.name as owner_name,
        u.email as owner_email,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(r.id) as total_ratings
      FROM stores s
      LEFT JOIN users u ON s.owner_id = u.id
      LEFT JOIN ratings r ON s.id = r.store_id
    `;

    const queryParams = [];

    // Add search filter
    if (search) {
      query += ` WHERE (s.name LIKE ? OR s.email LIKE ? OR s.address LIKE ?)`;
      queryParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ` GROUP BY s.id, s.name, s.email, s.address, s.created_at, u.name, u.email`;

    // Add sorting
    const allowedSortFields = ['name', 'email', 'address', 'created_at', 'average_rating', 'total_ratings'];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
    const order = sortOrder.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
    
    query += ` ORDER BY ${sortField} ${order}`;

    // Add pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), offset);

    const [result] = await pool.execute(query, queryParams);

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as count FROM stores s';
    const countParams = [];

    if (search) {
      countQuery += ` WHERE (s.name LIKE ? OR s.email LIKE ? OR s.address LIKE ?)`;
      countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const totalCount = parseInt(countResult[0].count);

    const stores = result.map(store => ({
      ...store,
      average_rating: parseFloat(store.average_rating).toFixed(1),
      total_ratings: parseInt(store.total_ratings)
    }));

    res.json({
      stores,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalCount,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get stores error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new user
router.post('/users', authenticateToken, requireAdmin, validateUserRegistration, async (req, res) => {
  try {
    const { name, email, password, address, role = 'user' } = req.body;

    // Check if user already exists
    const [existingUser] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, address, role]
    );

    // Get the created user
    const [newUser] = await pool.execute(
      'SELECT id, name, email, address, role, created_at FROM users WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: newUser[0]
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Create new store
router.post('/stores', authenticateToken, requireAdmin, validateStoreCreation, async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    // Check if store already exists
    const [existingStore] = await pool.execute(
      'SELECT id FROM stores WHERE email = ?',
      [email]
    );

    if (existingStore.length > 0) {
      return res.status(400).json({ message: 'Store with this email already exists' });
    }

    // Verify owner exists if provided
    if (ownerId) {
      const [ownerResult] = await pool.execute(
        'SELECT id FROM users WHERE id = ? AND role = ?',
        [ownerId, 'store_owner']
      );

      if (ownerResult.length === 0) {
        return res.status(400).json({ message: 'Invalid store owner ID' });
      }
    }

    // Create store
    const [result] = await pool.execute(
      'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
      [name, email, address, ownerId || null]
    );

    res.status(201).json({
      message: 'Store created successfully',
      store: {
        id: result.insertId,
        name,
        email,
        address,
        owner_id: ownerId || null
      }
    });
  } catch (error) {
    console.error('Create store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Update user
router.put('/users/:id', authenticateToken, requireAdmin, validateUserUpdate, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, address, role } = req.body;

    // Check if user exists
    const [existingUser] = await pool.execute(
      'SELECT id FROM users WHERE id = ?',
      [id]
    );

    if (existingUser.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if email is already taken by another user
    if (email) {
      const [emailCheck] = await pool.execute(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [email, id]
      );

      if (emailCheck.length > 0) {
        return res.status(400).json({ message: 'Email already taken by another user' });
      }
    }

    // Build update query dynamically
    const updates = [];
    const values = [];

    if (name) {
      updates.push(`name = ?`);
      values.push(name);
    }

    if (email) {
      updates.push(`email = ?`);
      values.push(email);
    }

    if (address) {
      updates.push(`address = ?`);
      values.push(address);
    }

    if (role) {
      updates.push(`role = ?`);
      values.push(role);
    }

    if (updates.length === 0) {
      return res.status(400).json({ message: 'No valid fields to update' });
    }

    values.push(id);

    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
    
    await pool.execute(query, values);

    // Get updated user data
    const [updatedUser] = await pool.execute(
      'SELECT id, name, email, address, role, created_at FROM users WHERE id = ?',
      [id]
    );

    res.json({
      message: 'User updated successfully',
      user: updatedUser[0]
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete user
router.delete('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent admin from deleting themselves
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ 
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Delete store
router.delete('/stores/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.execute(
      'DELETE FROM stores WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    res.json({ 
      message: 'Store deleted successfully'
    });
  } catch (error) {
    console.error('Delete store error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
