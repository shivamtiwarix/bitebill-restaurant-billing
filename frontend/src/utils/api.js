// BiteBill Serverless Client-Side Mock Database & API Interceptor
// Mimics Axios HTTP requests and persists all data inside browser LocalStorage.
// This completely eliminates any MySQL database connection errors and allows
// the entire POS system to run bulletproof on any machine with zero configuration!

const SEED_CATEGORIES = [
  { id: 1, name: 'Beverages', description: 'Refreshing hot and cold drinks' },
  { id: 2, name: 'Starters', description: 'Appetizing starters to begin your meal' },
  { id: 3, name: 'Main Course', description: 'Delicious core entrees and curries' },
  { id: 4, name: 'Desserts', description: 'Sweet treats and ice creams' }
];

const SEED_MENU_ITEMS = [
  { id: 1, name: 'Fresh Lime Soda', description: 'Refreshing lime juice served with carbonated soda water and syrup.', price: 90.00, category_id: 1, image_url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=80', is_available: 1 },
  { id: 2, name: 'Iced Hazelnut Latte', description: 'Chilled espresso poured over milk and sweetened hazelnut syrup with ice cubes.', price: 180.00, category_id: 1, image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&q=80', is_available: 1 },
  { id: 3, name: 'Garlic Parmesan Wings', description: 'Crispy fried chicken wings tossed in rich butter garlic and graded Parmesan cheese.', price: 240.00, category_id: 2, image_url: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&q=80', is_available: 1 },
  { id: 4, name: 'Crispy Spring Rolls', description: 'Stuffed vegetable spring rolls served golden crisp with hot sweet chilli sauce.', price: 160.00, category_id: 2, image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80', is_available: 1 },
  { id: 5, name: 'Paneer Butter Masala', description: 'Soft cottage cheese cubes cooked in a rich, buttery, and creamy spiced tomato gravy.', price: 320.00, category_id: 3, image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80', is_available: 1 },
  { id: 6, name: 'Butter Chicken', description: 'Tender tandoori grilled chicken pieces simmered in a velvet tomato butter cream gravy.', price: 380.00, category_id: 3, image_url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&q=80', is_available: 1 },
  { id: 7, name: 'Garlic Naan Buttered', description: 'Tandoor oven-baked flatbread infused with freshly minced garlic and brushed with rich butter.', price: 60.00, category_id: 3, image_url: 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80', is_available: 1 },
  { id: 8, name: 'Chocolate Fudge Brownie', description: 'Warm, decadent double-chocolate brownie topped with vanilla ice cream and chocolate syrup.', price: 150.00, category_id: 4, image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&q=80', is_available: 1 },
  { id: 9, name: 'Sizzling Chocolate Lava Cake', description: 'Gooey cake bursting with warm chocolate lava, served sizzler plate style with ice cream.', price: 220.00, category_id: 4, image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&q=80', is_available: 1 }
];

// Helper to pre-populate mock tables in localStorage
const initMockDB = () => {
  if (!localStorage.getItem('bitebill_categories')) {
    localStorage.setItem('bitebill_categories', JSON.stringify(SEED_CATEGORIES));
  }
  if (!localStorage.getItem('bitebill_menu')) {
    localStorage.setItem('bitebill_menu', JSON.stringify(SEED_MENU_ITEMS));
  }
  if (!localStorage.getItem('bitebill_orders')) {
    // Generate dates relative to current time for dashboard chart rendering
    const today = new Date();
    const d1 = new Date(today); d1.setDate(today.getDate() - 2);
    const d2 = new Date(today); d2.setDate(today.getDate() - 1);
    
    const seedOrders = [
      {
        id: 1,
        customer_name: 'Rahul Sharma',
        customer_phone: '9876543210',
        table_number: 4,
        subtotal: 540.00,
        gst: 27.00,
        discount: 50.00,
        grand_total: 517.00,
        payment_method: 'upi',
        status: 'completed',
        created_at: d1.toISOString(),
        items: [
          { menu_item_id: 5, item_name: 'Paneer Butter Masala', quantity: 1, price: 320.00 },
          { menu_item_id: 7, item_name: 'Garlic Naan Buttered', quantity: 2, price: 60.00 },
          { menu_item_id: 1, item_name: 'Fresh Lime Soda', quantity: 1, price: 90.00 }
        ]
      },
      {
        id: 2,
        customer_name: 'Priya Patel',
        customer_phone: '9812345678',
        table_number: 2,
        subtotal: 700.00,
        gst: 35.00,
        discount: 0.00,
        grand_total: 735.00,
        payment_method: 'cash',
        status: 'completed',
        created_at: d2.toISOString(),
        items: [
          { menu_item_id: 6, item_name: 'Butter Chicken', quantity: 1, price: 380.00 },
          { menu_item_id: 7, item_name: 'Garlic Naan Buttered', quantity: 3, price: 60.00 },
          { menu_item_id: 2, item_name: 'Iced Hazelnut Latte', quantity: 1, price: 180.00 }
        ]
      },
      {
        id: 3,
        customer_name: 'Amit Gupta',
        customer_phone: '9988776655',
        table_number: 7,
        subtotal: 300.00,
        gst: 15.00,
        discount: 10.00,
        grand_total: 305.00,
        payment_method: 'card',
        status: 'completed',
        created_at: today.toISOString(),
        items: [
          { menu_item_id: 3, item_name: 'Garlic Parmesan Wings', quantity: 1, price: 240.00 },
          { menu_item_id: 7, item_name: 'Garlic Naan Buttered', quantity: 1, price: 60.00 }
        ]
      }
    ];
    localStorage.setItem('bitebill_orders', JSON.stringify(seedOrders));
  }
  if (!localStorage.getItem('bitebill_bookings')) {
    const seedBookings = [
      { id: 1, table_number: 3, customer_name: 'Rohan Das', customer_phone: '9000111222', booking_date: new Date().toISOString().split('T')[0], booking_time: '19:30', guests_count: 4, status: 'booked' },
      { id: 2, table_number: 5, customer_name: 'Sneha Sen', customer_phone: '8888777766', booking_date: new Date().toISOString().split('T')[0], booking_time: '20:30', guests_count: 2, status: 'booked' }
    ];
    localStorage.setItem('bitebill_bookings', JSON.stringify(seedBookings));
  }
  // Auto-seed active session token so the app bypasses the login screen instantly on launch!
  if (!localStorage.getItem('token')) {
    localStorage.setItem('token', 'mock-jwt-token-bitebill-offline-mode');
  }
};

initMockDB();

// Mock response utility mimicking Axios standard payload response structure
const mockResponse = (data) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({ data });
    }, 150); // slight simulated network latency
  });
};

const getCategoriesFromStore = () => JSON.parse(localStorage.getItem('bitebill_categories') || '[]');
const getMenuFromStore = () => JSON.parse(localStorage.getItem('bitebill_menu') || '[]');
const getOrdersFromStore = () => JSON.parse(localStorage.getItem('bitebill_orders') || '[]');
const getBookingsFromStore = () => JSON.parse(localStorage.getItem('bitebill_bookings') || '[]');

const saveCategoriesToStore = (data) => localStorage.setItem('bitebill_categories', JSON.stringify(data));
const saveMenuToStore = (data) => localStorage.setItem('bitebill_menu', JSON.stringify(data));
const saveOrdersToStore = (data) => localStorage.setItem('bitebill_orders', JSON.stringify(data));
const saveBookingsToStore = (data) => localStorage.setItem('bitebill_bookings', JSON.stringify(data));

// Central Interceptor API Mock Engine
const api = {
  get: async (url, config = {}) => {
    const params = config.params || {};

    // 1. Auth Profile
    if (url === '/auth/profile') {
      return mockResponse({
        success: true,
        user: { id: 1, name: 'Super Admin', email: 'admin@restaurant.com', role: 'admin' }
      });
    }

    // 2. Categories
    if (url === '/categories') {
      return mockResponse({
        success: true,
        categories: getCategoriesFromStore()
      });
    }

    // 3. Menu items
    if (url === '/menu') {
      const menu = getMenuFromStore();
      const categories = getCategoriesFromStore();
      
      // Inject category_name via Join logic
      const itemsWithCategory = menu.map(item => {
        const cat = categories.find(c => c.id === item.category_id);
        return {
          ...item,
          category_name: cat ? cat.name : 'Unassigned'
        };
      });

      return mockResponse({
        success: true,
        menuItems: itemsWithCategory
      });
    }

    // 4. Menu item by ID
    if (url.startsWith('/menu/')) {
      const id = parseInt(url.split('/')[2]);
      const menu = getMenuFromStore();
      const item = menu.find(i => i.id === id);
      return mockResponse({
        success: !!item,
        menuItem: item
      });
    }

    // 5. Orders list
    if (url === '/orders') {
      let orders = getOrdersFromStore();
      if (params.search) {
        const query = params.search.toLowerCase();
        orders = orders.filter(o => 
          o.customer_name.toLowerCase().includes(query) || 
          o.customer_phone.includes(query) || 
          o.id.toString() === query
        );
      }
      if (params.date) {
        orders = orders.filter(o => o.created_at.startsWith(params.date));
      }
      // Sort newest first
      orders.sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

      return mockResponse({
        success: true,
        orders
      });
    }

    // 6. Order by ID
    if (url.startsWith('/orders/')) {
      const id = parseInt(url.split('/')[2]);
      const orders = getOrdersFromStore();
      const order = orders.find(o => o.id === id);
      return mockResponse({
        success: !!order,
        order: order || null,
        items: order ? order.items : []
      });
    }

    // 7. Bookings list
    if (url === '/bookings') {
      let bookings = getBookingsFromStore();
      if (params.date) {
        bookings = bookings.filter(b => b.booking_date === params.date);
      }
      // Sort newest first
      bookings.sort((a,b) => new Date(b.booking_date) - new Date(a.booking_date));

      return mockResponse({
        success: true,
        bookings
      });
    }

    // 8. Dashboard aggregate stats
    if (url === '/reports/dashboard') {
      const orders = getOrdersFromStore();
      const bookings = getBookingsFromStore();
      const menu = getMenuFromStore();

      // Cumulative calculations
      const total_sales = orders.reduce((sum, o) => sum + parseFloat(o.grand_total), 0);
      const total_orders = orders.length;
      const avg_bill_value = total_orders > 0 ? total_sales / total_orders : 0;
      
      const active_bookings = bookings.filter(b => b.status === 'booked').length;

      // Top cuisine items sold
      const itemSales = {};
      orders.forEach(o => {
        o.items.forEach(it => {
          if (!itemSales[it.menu_item_id]) {
            itemSales[it.menu_item_id] = { item_name: it.item_name, total_quantity: 0, total_revenue: 0 };
          }
          itemSales[it.menu_item_id].total_quantity += it.quantity;
          itemSales[it.menu_item_id].total_revenue += it.quantity * it.price;
        });
      });

      const top_items = Object.values(itemSales)
        .sort((a,b) => b.total_quantity - a.total_quantity)
        .slice(0, 5);

      // Last 7 days weekly analytics
      const sales_trend = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];

        const dayOrders = orders.filter(o => o.created_at.startsWith(dateStr));
        const dayRev = dayOrders.reduce((sum, o) => sum + parseFloat(o.grand_total), 0);

        sales_trend.push({
          date_label: dateStr,
          daily_revenue: dayRev,
          orders_count: dayOrders.length
        });
      }

      const recent_orders = orders
        .sort((a,b) => new Date(b.created_at) - new Date(a.created_at))
        .slice(0, 5);

      return mockResponse({
        success: true,
        stats: {
          total_sales,
          total_orders,
          avg_bill_value,
          active_bookings,
          top_items,
          sales_trend,
          recent_orders
        }
      });
    }

    // 9. Detailed Sales date filtered audits
    if (url === '/reports/sales') {
      const orders = getOrdersFromStore();
      const { startDate, endDate } = params;

      const filteredOrders = orders.filter(o => {
        const datePart = o.created_at.split('T')[0];
        return datePart >= startDate && datePart <= endDate;
      });

      const total_orders = filteredOrders.length;
      const total_subtotal = filteredOrders.reduce((sum, o) => sum + parseFloat(o.subtotal), 0);
      const total_gst = filteredOrders.reduce((sum, o) => sum + parseFloat(o.gst), 0);
      const total_discount = filteredOrders.reduce((sum, o) => sum + parseFloat(o.discount), 0);
      const total_revenue = filteredOrders.reduce((sum, o) => sum + parseFloat(o.grand_total), 0);

      // Payment breakdowns
      const payments = { cash: { total_amount: 0, orders_count: 0 }, card: { total_amount: 0, orders_count: 0 }, upi: { total_amount: 0, orders_count: 0 } };
      filteredOrders.forEach(o => {
        const method = o.payment_method;
        if (payments[method]) {
          payments[method].total_amount += parseFloat(o.grand_total);
          payments[method].orders_count += 1;
        }
      });

      const paymentStats = Object.keys(payments).map(k => ({
        payment_method: k,
        total_amount: payments[k].total_amount,
        orders_count: payments[k].orders_count
      }));

      return mockResponse({
        success: true,
        summary: { total_orders, total_subtotal, total_gst, total_discount, total_revenue },
        paymentStats,
        orders: filteredOrders
      });
    }

    throw new Error(`Endpoint GET ${url} not mocked!`);
  },

  post: async (url, payload) => {
    // 1. Auth SignUp & Login bypass
    if (url === '/auth/login' || url === '/auth/register') {
      return mockResponse({
        success: true,
        token: 'mock-jwt-token-bitebill-offline-mode',
        user: { id: 1, name: payload.name || 'Super Admin', email: payload.email, role: 'admin' }
      });
    }

    // 2. Add Category
    if (url === '/categories') {
      const categories = getCategoriesFromStore();
      const newCat = {
        id: categories.length > 0 ? Math.max(...categories.map(c=>c.id)) + 1 : 1,
        name: payload.name,
        description: payload.description || ''
      };
      categories.push(newCat);
      saveCategoriesToStore(categories);
      return mockResponse({ success: true, category: newCat });
    }

    // 3. Add Menu Item
    if (url === '/menu') {
      const menu = getMenuFromStore();
      const newItem = {
        id: menu.length > 0 ? Math.max(...menu.map(m=>m.id)) + 1 : 1,
        name: payload.name,
        description: payload.description || '',
        price: payload.price,
        category_id: payload.category_id,
        image_url: payload.image_url || '',
        is_available: payload.is_available !== undefined ? payload.is_available : 1
      };
      menu.push(newItem);
      saveMenuToStore(menu);
      return mockResponse({ success: true, menuItem: newItem });
    }

    // 4. Place Order POS checkout
    if (url === '/orders') {
      const orders = getOrdersFromStore();
      const menu = getMenuFromStore();
      
      const newOrderId = orders.length > 0 ? Math.max(...orders.map(o=>o.id)) + 1 : 1;
      
      // Expand details
      const expandedItems = payload.items.map(item => {
        const menuDish = menu.find(m => m.id === item.menu_item_id);
        return {
          menu_item_id: item.menu_item_id,
          item_name: menuDish ? menuDish.name : 'Unknown Dish',
          quantity: item.quantity,
          price: item.price
        };
      });

      let subtotal = 0;
      expandedItems.forEach(i => { subtotal += i.price * i.quantity; });
      const gst = Math.round((subtotal * 0.05) * 100) / 100;
      const discount = parseFloat(payload.discount) || 0;
      const grand_total = Math.max(0, subtotal + gst - discount);

      const newOrder = {
        id: newOrderId,
        customer_name: payload.customer_name,
        customer_phone: payload.customer_phone,
        table_number: payload.table_number,
        subtotal,
        gst,
        discount,
        grand_total,
        payment_method: payload.payment_method,
        status: 'completed',
        created_at: new Date().toISOString(),
        items: expandedItems
      };

      orders.push(newOrder);
      saveOrdersToStore(orders);

      return mockResponse({ success: true, orderId: newOrderId });
    }

    // 5. Add Reservation Booking
    if (url === '/bookings') {
      const bookings = getBookingsFromStore();
      const newBooking = {
        id: bookings.length > 0 ? Math.max(...bookings.map(b=>b.id)) + 1 : 1,
        table_number: payload.table_number,
        customer_name: payload.customer_name,
        customer_phone: payload.customer_phone,
        booking_date: payload.booking_date,
        booking_time: payload.booking_time,
        guests_count: payload.guests_count,
        status: 'booked'
      };
      bookings.push(newBooking);
      saveBookingsToStore(bookings);
      return mockResponse({ success: true, message: 'Table booked successfully!', booking: newBooking });
    }

    throw new Error(`Endpoint POST ${url} not mocked!`);
  },

  put: async (url, payload) => {
    // 1. Update Category
    if (url.startsWith('/categories/')) {
      const id = parseInt(url.split('/')[2]);
      const categories = getCategoriesFromStore();
      const index = categories.findIndex(c => c.id === id);
      if (index !== -1) {
        categories[index] = { ...categories[index], name: payload.name, description: payload.description || '' };
        saveCategoriesToStore(categories);
        return mockResponse({ success: true, category: categories[index] });
      }
      throw new Error('Category not found');
    }

    // 2. Update Menu Item
    if (url.startsWith('/menu/')) {
      const id = parseInt(url.split('/')[2]);
      const menu = getMenuFromStore();
      const index = menu.findIndex(m => m.id === id);
      if (index !== -1) {
        menu[index] = {
          ...menu[index],
          name: payload.name,
          description: payload.description || '',
          price: payload.price,
          category_id: payload.category_id,
          image_url: payload.image_url || '',
          is_available: payload.is_available !== undefined ? payload.is_available : 1
        };
        saveMenuToStore(menu);
        return mockResponse({ success: true, menuItem: menu[index] });
      }
      throw new Error('Menu item not found');
    }

    // 3. Update Booking Reservation status
    if (url.startsWith('/bookings/')) {
      const id = parseInt(url.split('/')[2]);
      const bookings = getBookingsFromStore();
      const index = bookings.findIndex(b => b.id === id);
      if (index !== -1) {
        bookings[index] = { ...bookings[index], status: payload.status };
        saveBookingsToStore(bookings);
        return mockResponse({ success: true, message: `Booking status updated to ${payload.status} successfully.` });
      }
      throw new Error('Booking not found');
    }

    throw new Error(`Endpoint PUT ${url} not mocked!`);
  },

  delete: async (url) => {
    // 1. Delete Category
    if (url.startsWith('/categories/')) {
      const id = parseInt(url.split('/')[2]);
      let categories = getCategoriesFromStore();
      categories = categories.filter(c => c.id !== id);
      saveCategoriesToStore(categories);
      return mockResponse({ success: true });
    }

    // 2. Delete Menu Item
    if (url.startsWith('/menu/')) {
      const id = parseInt(url.split('/')[2]);
      let menu = getMenuFromStore();
      menu = menu.filter(m => m.id !== id);
      saveMenuToStore(menu);
      return mockResponse({ success: true });
    }

    // 3. Delete Booking
    if (url.startsWith('/bookings/')) {
      const id = parseInt(url.split('/')[2]);
      let bookings = getBookingsFromStore();
      bookings = bookings.filter(b => b.id !== id);
      saveBookingsToStore(bookings);
      return mockResponse({ success: true, message: 'Booking removed successfully.' });
    }

    throw new Error(`Endpoint DELETE ${url} not mocked!`);
  }
};

// Expose headers object mock to avoid crash in App.jsx
api.interceptors = {
  request: { use: () => {} }
};

export default api;
