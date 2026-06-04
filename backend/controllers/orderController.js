const db = require('../config/db');

// Create new order (uses MySQL transaction for integrity)
exports.createOrder = async (req, res, next) => {
  const {
    customer_name,
    customer_phone,
    table_number,
    items, // Array of { menu_item_id, quantity, price }
    discount,
    payment_method
  } = req.body;

  if (!customer_name || !customer_phone || !table_number || !items || items.length === 0 || !payment_method) {
    return res.status(400).json({ success: false, message: 'Missing billing details or empty items cart' });
  }

  // Get current user ID (who is processing the invoice)
  const userId = req.user.id;

  const connection = await db.getConnection();
  try {
    // Start transaction
    await connection.beginTransaction();

    // 1. Calculate values
    let subtotal = 0;
    for (const item of items) {
      subtotal += item.price * item.quantity;
    }

    // Standard 5% GST for Restaurants
    const gstRate = 0.05; 
    const gst = Math.round((subtotal * gstRate) * 100) / 100;
    const cleanDiscount = parseFloat(discount) || 0;
    const grand_total = Math.max(0, subtotal + gst - cleanDiscount);

    // 2. Insert into orders table
    const [orderResult] = await connection.query(
      `INSERT INTO orders 
        (customer_name, customer_phone, table_number, subtotal, gst, discount, grand_total, payment_method, status, user_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'completed', ?)`,
      [customer_name, customer_phone, table_number, subtotal, gst, cleanDiscount, grand_total, payment_method, userId]
    );

    const orderId = orderResult.insertId;

    // 3. Insert items into order_items table
    const itemValues = items.map(item => [
      orderId,
      item.menu_item_id,
      item.quantity,
      item.price
    ]);

    await connection.query(
      'INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES ?',
      [itemValues]
    );

    // Commit transaction
    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Invoice created successfully',
      orderId,
      order: {
        id: orderId,
        customer_name,
        customer_phone,
        table_number,
        subtotal,
        gst,
        discount: cleanDiscount,
        grand_total,
        payment_method,
        status: 'completed',
        created_at: new Date()
      }
    });
  } catch (error) {
    // Rollback transaction on failure
    await connection.rollback();
    next(error);
  } finally {
    connection.release();
  }
};

// Get all orders (history)
exports.getOrders = async (req, res, next) => {
  const { search, date } = req.query;
  let query = `
    SELECT o.*, u.name AS cashier_name 
    FROM orders o 
    LEFT JOIN users u ON o.user_id = u.id
  `;
  const params = [];

  const filters = [];
  if (search) {
    filters.push('(o.customer_name LIKE ? OR o.customer_phone LIKE ? OR o.id = ?)');
    params.push(`%${search}%`, `%${search}%`, parseInt(search) || 0);
  }
  if (date) {
    filters.push('DATE(o.created_at) = ?');
    params.push(date);
  }

  if (filters.length > 0) {
    query += ' WHERE ' + filters.join(' AND ');
  }

  query += ' ORDER BY o.created_at DESC';

  try {
    const [rows] = await db.query(query, params);
    res.json({ success: true, orders: rows });
  } catch (error) {
    next(error);
  }
};

// Get single order detailed information (with order items)
exports.getOrderById = async (req, res, next) => {
  const { id } = req.params;

  try {
    const [orderRows] = await db.query(
      `SELECT o.*, u.name AS cashier_name 
       FROM orders o 
       LEFT JOIN users u ON o.user_id = u.id 
       WHERE o.id = ?`,
      [id]
    );

    if (orderRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const order = orderRows[0];

    // Fetch order items with menu item details
    const [itemRows] = await db.query(
      `SELECT oi.*, m.name AS item_name, m.image_url 
       FROM order_items oi 
       LEFT JOIN menu_items m ON oi.menu_item_id = m.id 
       WHERE oi.order_id = ?`,
      [id]
    );

    res.json({
      success: true,
      order,
      items: itemRows
    });
  } catch (error) {
    next(error);
  }
};
