const db = require('../config/db');

// Get overall stats for dashboard
exports.getDashboardStats = async (req, res, next) => {
  try {
    // 1. Core aggregates
    const [aggregates] = await db.query(`
      SELECT 
        COALESCE(SUM(grand_total), 0) AS total_sales,
        COUNT(id) AS total_orders,
        COALESCE(AVG(grand_total), 0) AS avg_bill_value
      FROM orders
    `);

    const stats = aggregates[0];

    // 2. Active bookings count (today onwards)
    const [bookings] = await db.query(`
      SELECT COUNT(id) AS active_bookings 
      FROM table_bookings 
      WHERE booking_date >= CURDATE() AND status = 'booked'
    `);
    
    stats.active_bookings = bookings[0].active_bookings;

    // 3. Top selling menu items (for analytics)
    const [topItems] = await db.query(`
      SELECT 
        m.name AS item_name,
        SUM(oi.quantity) AS total_quantity,
        SUM(oi.quantity * oi.price) AS total_revenue
      FROM order_items oi
      JOIN menu_items m ON oi.menu_item_id = m.id
      GROUP BY oi.menu_item_id
      ORDER BY total_quantity DESC
      LIMIT 5
    `);

    stats.top_items = topItems;

    // 4. Last 7 Days Daily Sales Chart Data
    // We generate a series of past 7 days and join sales data
    const [salesTrend] = await db.query(`
      SELECT 
        DATE(created_at) AS date_label,
        COALESCE(SUM(grand_total), 0) AS daily_revenue,
        COUNT(id) AS orders_count
      FROM orders
      WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
      GROUP BY DATE(created_at)
      ORDER BY DATE(created_at) ASC
    `);

    stats.sales_trend = salesTrend;

    // 5. Recent 5 Orders list
    const [recentOrders] = await db.query(`
      SELECT id, customer_name, table_number, grand_total, payment_method, created_at
      FROM orders
      ORDER BY created_at DESC
      LIMIT 5
    `);

    stats.recent_orders = recentOrders;

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    next(error);
  }
};

// Get detailed date-filtered sales reports
exports.getSalesReport = async (req, res, next) => {
  const { startDate, endDate } = req.query;

  if (!startDate || !endDate) {
    return res.status(400).json({ success: false, message: 'Start date and End date are required' });
  }

  try {
    const [orders] = await db.query(
      `SELECT o.*, u.name AS cashier_name
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE DATE(o.created_at) BETWEEN ? AND ?
       ORDER BY o.created_at ASC`,
      [startDate, endDate]
    );

    const [aggregates] = await db.query(
      `SELECT 
        COUNT(id) as total_orders,
        COALESCE(SUM(subtotal), 0) as total_subtotal,
        COALESCE(SUM(gst), 0) as total_gst,
        COALESCE(SUM(discount), 0) as total_discount,
        COALESCE(SUM(grand_total), 0) as total_revenue
       FROM orders
       WHERE DATE(created_at) BETWEEN ? AND ?`,
      [startDate, endDate]
    );

    // Grouping by payment method
    const [paymentStats] = await db.query(
      `SELECT payment_method, COALESCE(SUM(grand_total), 0) as total_amount, COUNT(id) as orders_count
       FROM orders
       WHERE DATE(created_at) BETWEEN ? AND ?
       GROUP BY payment_method`,
      [startDate, endDate]
    );

    res.json({
      success: true,
      summary: aggregates[0],
      paymentStats,
      orders
    });
  } catch (error) {
    next(error);
  }
};
