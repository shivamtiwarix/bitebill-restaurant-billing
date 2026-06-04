const express = require('express');
const cors = require('cors');
require('dotenv').config();
const errorHandler = require('./middleware/errorMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS with default settings (allow all origins, credentials, methods)
app.use(cors());

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple welcome route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the Restaurant Billing System API Server',
    status: 'Running'
  });
});

// Import and register Routes
const authRoutes = require('./routes/authRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const reportRoutes = require('./routes/reportRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reports', reportRoutes);

// Centralized error handler
app.use(errorHandler);

// Launch server
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`Server started successfully on PORT ${PORT}`);
  console.log(`Local API URL: http://localhost:${PORT}`);
  console.log(`=========================================`);
});
