const db = require('../config/db');

// Get all menu items with category names
exports.getMenuItems = async (req, res, next) => {
  const { category, search } = req.query;
  let query = `
    SELECT m.*, c.name AS category_name 
    FROM menu_items m 
    LEFT JOIN categories c ON m.category_id = c.id
  `;
  const params = [];

  // Filtering & search criteria
  if (category || search) {
    query += ' WHERE ';
    const filters = [];
    if (category) {
      filters.push('m.category_id = ?');
      params.push(category);
    }
    if (search) {
      filters.push('(m.name LIKE ? OR m.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    query += filters.join(' AND ');
  }

  query += ' ORDER BY m.name ASC';

  try {
    const [rows] = await db.query(query, params);
    res.json({ success: true, menuItems: rows });
  } catch (error) {
    next(error);
  }
};

// Get single menu item by ID
exports.getMenuItemById = async (req, res, next) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(
      'SELECT m.*, c.name AS category_name FROM menu_items m LEFT JOIN categories c ON m.category_id = c.id WHERE m.id = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    res.json({ success: true, menuItem: rows[0] });
  } catch (error) {
    next(error);
  }
};

// Create new menu item
exports.createMenuItem = async (req, res, next) => {
  const { name, description, price, category_id, image_url, is_available } = req.body;

  if (!name || price === undefined || !category_id) {
    return res.status(400).json({ success: false, message: 'Name, price, and category are required' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO menu_items (name, description, price, category_id, image_url, is_available) VALUES (?, ?, ?, ?, ?, ?)',
      [name, description, price, category_id, image_url || null, is_available !== undefined ? is_available : true]
    );

    res.status(201).json({
      success: true,
      message: 'Menu item created successfully',
      menuItem: {
        id: result.insertId,
        name,
        description,
        price,
        category_id,
        image_url,
        is_available: is_available !== undefined ? is_available : true
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update menu item
exports.updateMenuItem = async (req, res, next) => {
  const { id } = req.params;
  const { name, description, price, category_id, image_url, is_available } = req.body;

  if (!name || price === undefined || !category_id) {
    return res.status(400).json({ success: false, message: 'Name, price, and category are required' });
  }

  try {
    const [existing] = await db.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    await db.query(
      'UPDATE menu_items SET name = ?, description = ?, price = ?, category_id = ?, image_url = ?, is_available = ? WHERE id = ?',
      [name, description, price, category_id, image_url || null, is_available !== undefined ? is_available : true, id]
    );

    res.json({
      success: true,
      message: 'Menu item updated successfully',
      menuItem: {
        id: parseInt(id),
        name,
        description,
        price,
        category_id,
        image_url,
        is_available
      }
    });
  } catch (error) {
    next(error);
  }
};

// Delete menu item
exports.deleteMenuItem = async (req, res, next) => {
  const { id } = req.params;

  try {
    const [existing] = await db.query('SELECT * FROM menu_items WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Menu item not found' });
    }

    await db.query('DELETE FROM menu_items WHERE id = ?', [id]);
    res.json({ success: true, message: 'Menu item deleted successfully' });
  } catch (error) {
    next(error);
  }
};
