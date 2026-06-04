const db = require('../config/db');

// Get all bookings
exports.getBookings = async (req, res, next) => {
  const { date } = req.query;
  let query = 'SELECT * FROM table_bookings';
  const params = [];

  if (date) {
    query += ' WHERE booking_date = ?';
    params.push(date);
  }

  query += ' ORDER BY booking_date DESC, booking_time DESC';

  try {
    const [rows] = await db.query(query, params);
    res.json({ success: true, bookings: rows });
  } catch (error) {
    next(error);
  }
};

// Create a table booking
exports.createBooking = async (req, res, next) => {
  const { table_number, customer_name, customer_phone, booking_date, booking_time, guests_count } = req.body;

  if (!table_number || !customer_name || !customer_phone || !booking_date || !booking_time || !guests_count) {
    return res.status(400).json({ success: false, message: 'All booking fields are required' });
  }

  try {
    // Check if table is already booked on the same date and time (simplistic overlapping check)
    const [existing] = await db.query(
      `SELECT * FROM table_bookings 
       WHERE table_number = ? AND booking_date = ? AND booking_time = ? AND status = 'booked'`,
      [table_number, booking_date, booking_time]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: `Table ${table_number} is already reserved for this date and time!` });
    }

    const [result] = await db.query(
      `INSERT INTO table_bookings 
        (table_number, customer_name, customer_phone, booking_date, booking_time, guests_count, status) 
       VALUES (?, ?, ?, ?, ?, ?, 'booked')`,
      [table_number, customer_name, customer_phone, booking_date, booking_time, guests_count]
    );

    res.status(201).json({
      success: true,
      message: 'Table booked successfully!',
      booking: {
        id: result.insertId,
        table_number,
        customer_name,
        customer_phone,
        booking_date,
        booking_time,
        guests_count,
        status: 'booked'
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update booking status (booked / completed / cancelled)
exports.updateBookingStatus = async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!['booked', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid booking status' });
  }

  try {
    const [existing] = await db.query('SELECT * FROM table_bookings WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    await db.query('UPDATE table_bookings SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, message: `Booking status updated to ${status} successfully.` });
  } catch (error) {
    next(error);
  }
};

// Delete booking
exports.deleteBooking = async (req, res, next) => {
  const { id } = req.params;

  try {
    const [existing] = await db.query('SELECT * FROM table_bookings WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    await db.query('DELETE FROM table_bookings WHERE id = ?', [id]);
    res.json({ success: true, message: 'Booking removed successfully.' });
  } catch (error) {
    next(error);
  }
};
