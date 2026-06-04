# BiteBill - Modern Full-Stack Restaurant Billing System & POS

BiteBill is a premium, production-ready, full-stack **Restaurant Billing & Point-of-Sale (POS) System** web application. Built for a college Web Technology project, it uses a high-performance **React + Vite** frontend, a solid **Node.js + Express.js** backend, and a robust **MySQL** database pool.

It features standard administrative panels, dynamic billing carts, automated tax (GST) and discount calculations, VIP table reservations, interactive SVG charts, instant receipt printing, PDF downloads, and Excel-compatible sales auditing spreadsheets.

---

## 🌟 Key Features

1. **Secure Administrative Auth:** Cashier login and signup with encrypted credentials (`bcryptjs`) and authenticated session tokens (`jsonwebtoken`).
2. **Dynamic POS Billing Cart:** Search items, filter by horizontal category pills, increment/decrement items instantly in the cart sidebar.
3. **Automated Calculations:** Immediate auto-calculation of subtotal, flat discounts, GST (5% standard tax), and grand totals.
4. **Instant Printable Invoice & PDF:** Clean, minimal thermal-style tax receipts that can be printed or saved as PDF natively with one click.
5. **Dynamic QR Code Validation:** Automatically embeds standard QR codes on receipts linked to online invoice validation APIs.
6. **Active Table Reservation System:** Interactive VIP table booking tracker with arrival and cancellation indicators.
7. **Weekly Sales analytics:** High-performance responsive vector SVG trend charts with floating interactive tooltips.
8. **Date-Filtered sales Auditing:** Generate cumulative sales summaries and download complete transactions lists directly as CSV sheets for Microsoft Excel.
9. **Premium Dark/Light Mode:** Full responsive styling transitions utilizing HSL color accents, Outfit typography, and custom glassmorphism overlays.

---

## 📁 Full Folder Structure

```
billing_System/
├── backend/
│   ├── config/
│   │   └── db.js                 # MySQL Database pool connection using mysql2/promise
│   ├── controllers/
│   │   ├── authController.js     # Admin signup, login, and token-based profile loader
│   │   ├── categoryController.js # Food categories management controllers
│   │   ├── menuController.js     # Dishes menu items CRUD controllers
│   │   ├── orderController.js    # Order placing transaction and invoice loaders
│   │   ├── reportController.js   # Weekly trends and detailed sales filters
│   │   └── bookingController.js  # VIP Table bookings scheduler
│   ├── middleware/
│   │   ├── authMiddleware.js     # JWT token validation gatekeeper
│   │   └── errorMiddleware.js    # Centralized global Express error handler
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth routes
│   │   ├── categoryRoutes.js     # /api/categories routes
│   │   ├── menuRoutes.js         # /api/menu routes
│   │   ├── orderRoutes.js        # /api/orders routes
│   │   ├── reportRoutes.js       # /api/reports routes
│   │   └── bookingRoutes.js      # /api/bookings routes
│   ├── .env                      # Ports, DB credentials, JWT secret details
│   ├── schema.sql                # Complete database schemas and mock seed data
│   ├── server.js                 # Express server launcher file
│   └── package.json              # Backend dependencies
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx       # Left administrative side navigation panel
│   │   │   ├── Navbar.jsx        # Dynamic top title bar, clock, and theme trigger
│   │   │   ├── ProtectedRoute.jsx# Auth wrapper redirecting non-logins
│   │   │   ├── StatCard.jsx      # Dashboard quick indicators
│   │   │   ├── SalesChart.jsx    # Dynamic vector SVG weekly sales line graph
│   │   │   └── InvoiceModal.jsx  # Printable tax receipts, QR codes, and PDF popups
│   │   ├── context/
│   │   │   ├── AuthContext.jsx   # Persists JWT cashier sessions
│   │   │   └── ThemeContext.jsx  # Operates active light/dark state
│   │   ├── pages/
│   │   │   ├── Login.jsx         # Glassmorphic admin signin screen
│   │   │   ├── Register.jsx      # Glassmorphic admin registration screen
│   │   │   ├── Dashboard.jsx     # Sales trend graphs, top dishes, and recent logs
│   │   │   ├── Billing.jsx       # Full POS categorized cart billing dashboard
│   │   │   ├── MenuManagement.jsx# Administrative dish tuning panels
│   │   │   ├── OrdersHistory.jsx # Searchable, paginated past invoices
│   │   │   ├── TableBookings.jsx # Table reservations scheduler panel
│   │   │   └── Reports.jsx       # Sales audits and Excel CSV downloads
│   │   ├── utils/
│   │   │   └── api.js            # Axios client with auto-JWT headers
│   │   ├── App.jsx               # Routes tree mapping
│   │   ├── index.css             # Tailwind entries, scrollbars, and print layout styles
│   │   └── main.jsx              # React mounting root
│   ├── index.html                # Main template file
│   ├── tailwind.config.js        # Tailwind v3 layout adjustments
│   ├── postcss.config.js         # CSS compiler plugins
│   └── package.json              # Frontend dependencies
└── README.md                     # Setup instructions manual
```

---

## 🛠️ Complete Dependencies

### Backend Dependencies (`backend/package.json`)
* **`express` (^4.19.2):** Primary HTTP routing API controller framework.
* **`mysql2` (^3.9.8):** Connection client supporting promisified MySQL queries.
* **`cors` (^2.8.5):** Enables cross-origin requests from frontend port `5173`.
* **`dotenv` (^16.4.5):** Environment variable security controller.
* **`bcryptjs` (^2.4.3):** Blowfish cipher password hashing logic.
* **`jsonwebtoken` (^9.0.2):** Secure JWT auth token signing and verification.
* **`nodemon` (^3.1.0 - Dev):** Hot-reloading development server compiler.

### Frontend Dependencies (`frontend/package.json`)
* **`react` & `react-dom` (^18.3.1):** Core UI component library.
* **`react-router-dom` (^6.23.1):** Single Page Application navigation router.
* **`axios` (^1.6.8):** Promise-based REST API fetch client.
* **`lucide-react` (^0.379.0):** Clean, lightweight modern vector stroke icons.
* **`canvas-confetti` (^1.9.3):** Pop fireworks billing completion trigger.
* **`tailwindcss` (^3.4.3 - Dev):** Custom class-based CSS layout compiler.

---

## 🖥️ Localhost System Ports

* **React Frontend:** `http://localhost:5173`
* **Node Express Backend:** `http://localhost:5000`
* **MySQL Database Host:** `localhost:3306`

---

## 🛢️ MySQL Setup Steps

1. Launch your local MySQL service (using XAMPP, WampServer, or direct command line mysql service).
2. Open a database manager like **phpMyAdmin** or **MySQL Workbench**.
3. Create a brand new database named:
   ```sql
   CREATE DATABASE restaurant_billing;
   ```
4. Select the database and import the raw SQL file located at: `backend/schema.sql`.
   * *Alternatively*, run the following terminal script if you have MySQL added to your System PATH:
     ```bash
     mysql -u root -p restaurant_billing < backend/schema.sql
     ```
5. Note: The schema automatically inserts a primary admin credentials cashier, default categories, multiple popular food items, and several mock orders so the graphs display data immediately!

---

## 🚀 Setup & Launching Commands

Follow these step-by-step instructions to compile and launch the application. Ensure you have **Node.js (v16+)** installed.

### Step 1: Open Terminal and Install Backend Packages
```bash
cd backend
npm install
```

### Step 2: Configure Environment Variables
Inside the `backend/` folder, check the `.env` file and adjust your database connection credentials if they differ from standard default:
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=restaurant_billing
JWT_SECRET=supersecretkey12345!@#
JWT_EXPIRES_IN=7d
```

### Step 3: Run the Backend API Server
```bash
npm run dev
```
*You should see a message: `MySQL Database Connected Successfully to: restaurant_billing` followed by `Server started successfully on PORT 5000`.*

---

### Step 4: Open a New Terminal and Install Frontend Packages
```bash
cd frontend
npm install
```

### Step 5: Run the Frontend React Server
```bash
npm run dev
```
*Open your browser and navigate to `http://localhost:5173`.*

---

## 🧑‍💻 How to Test & Use the App

1. **Admin Login:**
   * Go to `http://localhost:5173`. You will be redirected to the secure glassmorphic `/login` page.
   * Log in with our default pre-seeded credentials:
     * **Email:** `admin@restaurant.com`
     * **Password:** `admin123`
   * *Or* click the register link to create a custom cashier admin profile.
2. **Auditing the Dashboard:**
   * Upon sign-in, view live sales revenue, invoices count, average billing size, and active bookings.
   * Hover over the orange Weekly Revenue vector graph to check specific daily revenue.
   * Observe the top selling cuisines ranking and last 5 settled order sheets.
3. **Generating a Custom Bill (POS POS):**
   * Navigate to **POS Billing** in the sidebar.
   * Type in the search input or click category pills (e.g., *Main Course*, *Beverages*) to filter items.
   * Click the **Add** button on the food cards. Observe quantities increment in the right cart column.
   * Change quantities in the cart or remove dishes.
   * In the checkout form, type in customer details, table number (e.g., `4`), select payment method (e.g., *UPI / QR*), and input flat discount (e.g., `50`).
   * Hit **Settle Invoice**. Colorful confetti fireworks will celebrate the settlement, and a printable modal will display the tax invoice!
4. **Print / Save PDF / Scan QR Code:**
   * In the popover invoice modal, inspect the thermal receipt containing store details, billing items, GST (5% standard tax), and discounts.
   * Click **Toggle QR Code** to show/hide the dynamic verification QR code.
   * Click **Print Invoice / Save PDF** to trigger the browser's native print screen. Select "Save as PDF" to download a clean invoice PDF, or select your physical printer to print a physical receipt copy.
5. **Managing Table Reservations:**
   * Click **Table Booking** in the sidebar.
   * Reserve a table for a guest by typing name, phone, table number, date, time, and guests count.
   * In the reservation log table, toggle their status from "booked" to "completed" (arrived) or "cancelled".
6. **Menu Item CRUD Adjustments:**
   * Navigate to **Menu & Category**.
   * Toggle a dish's status between "Available" and "Sold Out".
   * Use the forms on the right to append new dishes, modify prices, or create whole new menu category segments.
7. **Exporting Sales Audits to Microsoft Excel:**
   * Navigate to **Sales Reports**.
   * Pick a custom date range. The system will compile total sales, cumulative taxes, and payment method summaries.
   * Click the **Export Report to Excel** button. A clean `.csv` spreadsheet file will download immediately, which can be opened natively in Excel or Google Sheets.

---

## 📷 Screenshots Description for College Project File

If you are compiling a college project documentation file, include screenshots of the following sections:

1. **Cashier Access Gateway:** Glassmorphism signin container showcasing verification boxes and green safety check signals.
2. **Dashboard Analytics Center:** Highlights the four stat boxes, interactive orange SVG trend line chart, and the table lists of top dishes.
3. **Point of Sale (POS) Grid:** Grid layout of appetizing cuisine items cards with categories next to the active billing cart panel.
4. **Thermal Tax Receipt Popover:** Popover sheet containing dashed borders, GST tax lines, cashier verification tags, and the inline digital QR code.
5. **Table Bookings floor list:** VIP reservation calendar grid and colorful checkmarks for seated guests.
6. **Excel Auditor Panel:** Excel downloading trigger card beside payment method breakdown widgets.
7. **Vibrant Dark Mode:** Showcase the system running in premium charcoal theme mode.

---

*This project is completely open source and free to use for collegiate academic evaluations. Enjoy coding with BiteBill!*
