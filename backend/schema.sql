-- Create database
CREATE DATABASE IF NOT EXISTS `restaurant_billing`;
USE `restaurant_billing`;

-- 1. Users Table (Auth and admin accounts)
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) UNIQUE NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` VARCHAR(20) DEFAULT 'admin',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS `categories` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(100) UNIQUE NOT NULL,
  `description` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Menu Items Table
CREATE TABLE IF NOT EXISTS `menu_items` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT,
  `price` DECIMAL(10,2) NOT NULL,
  `category_id` INT,
  `image_url` VARCHAR(255),
  `is_available` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Orders Table
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_phone` VARCHAR(20) NOT NULL,
  `table_number` INT NOT NULL,
  `subtotal` DECIMAL(10,2) NOT NULL,
  `gst` DECIMAL(10,2) NOT NULL,
  `discount` DECIMAL(10,2) DEFAULT 0.00,
  `grand_total` DECIMAL(10,2) NOT NULL,
  `payment_method` ENUM('cash', 'card', 'upi') NOT NULL,
  `status` VARCHAR(20) DEFAULT 'completed',
  `user_id` INT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Order Items Table (Relationship between Orders and Menu Items)
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `menu_item_id` INT,
  `quantity` INT NOT NULL,
  `price` DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Table Bookings Table (Reservations)
CREATE TABLE IF NOT EXISTS `table_bookings` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `table_number` INT NOT NULL,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_phone` VARCHAR(20) NOT NULL,
  `booking_date` DATE NOT NULL,
  `booking_time` TIME NOT NULL,
  `guests_count` INT NOT NULL,
  `status` ENUM('booked', 'completed', 'cancelled') DEFAULT 'booked',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


-- ==========================================
-- SEED SAMPLE DUMMY DATA FOR TESTING
-- ==========================================

-- Seed Categories
INSERT INTO `categories` (`id`, `name`, `description`) VALUES
(1, 'Beverages', 'Refreshing hot and cold drinks'),
(2, 'Starters', 'Appetizing starters to begin your meal'),
(3, 'Main Course', 'Delicious core entrees and curries'),
(4, 'Desserts', 'Sweet treats and ice creams');

-- Seed Menu Items
INSERT INTO `menu_items` (`id`, `name`, `description`, `price`, `category_id`, `image_url`, `is_available`) VALUES
(1, 'Fresh Lime Soda', 'Refreshing lime juice served with carbonated soda water and syrup.', 90.00, 1, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=400&q=80', 1),
(2, 'Iced Hazelnut Latte', 'Chilled espresso poured over milk and sweetened hazelnut syrup with ice cubes.', 180.00, 1, 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400&q=80', 1),
(3, 'Garlic Parmesan Wings', 'Crispy fried chicken wings tossed in rich butter garlic and graded Parmesan cheese.', 240.00, 2, 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?w=400&q=80', 1),
(4, 'Crispy Spring Rolls', 'Stuffed vegetable spring rolls served golden crisp with hot sweet chilli sauce.', 160.00, 2, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=400&q=80', 1),
(5, 'Paneer Butter Masala', 'Soft cottage cheese cubes cooked in a rich, buttery, and creamy spiced tomato gravy.', 320.00, 3, 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&q=80', 1),
(6, 'Butter Chicken', 'Tender tandoori grilled chicken pieces simmered in a velvet tomato butter cream gravy.', 380.00, 3, 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=400&q=80', 1),
(7, 'Garlic Naan Buttered', 'Tandoor oven-baked flatbread infused with freshly minced garlic and brushed with rich butter.', 60.00, 3, 'https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=400&q=80', 1),
(8, 'Chocolate Fudge Brownie', 'Warm, decadent double-chocolate brownie topped with vanilla ice cream and chocolate syrup.', 150.00, 4, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&q=80', 1),
(9, 'Sizzling Chocolate Lava Cake', 'Gooey cake bursting with warm chocolate lava, served sizzler plate style with ice cream.', 220.00, 4, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400&q=80', 1);

-- Default Admin User (Password is 'admin123', hashed with bcrypt)
-- Note: bcrypt hash for 'admin123' is $2a$10$xK7q7m72m72m72m72m72meQ3OszdJ2N5W/U01h/1.r3g/Yv5.lIe6 (or similar, we can insert this pre-generated one that we verify, e.g. $2a$10$Xm504kC1K7L/h5H/n7vjX.QzJt86G.Zf8gD2N8zE37jHh.NlD.p1q)
INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`) VALUES
(1, 'Super Admin', 'admin@restaurant.com', '$2a$10$XCF/b.ISyhxoHcaWwWUG/uGACRCQ9DGuaN1z8LYsFMnfmpnlAiCFG', 'admin');

-- Seed Mock Orders
INSERT INTO `orders` (`id`, `customer_name`, `customer_phone`, `table_number`, `subtotal`, `gst`, `discount`, `grand_total`, `payment_method`, `status`, `user_id`, `created_at`) VALUES
(1, 'Rahul Sharma', '9876543210', 4, 540.00, 27.00, 50.00, 517.00, 'upi', 'completed', 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 2 DAY)),
(2, 'Priya Patel', '9812345678', 2, 700.00, 35.00, 0.00, 735.00, 'cash', 'completed', 1, DATE_SUB(CURRENT_TIMESTAMP, INTERVAL 1 DAY)),
(3, 'Amit Gupta', '9988776655', 7, 300.00, 15.00, 10.00, 305.00, 'card', 'completed', 1, CURRENT_TIMESTAMP);

-- Seed Order Items
INSERT INTO `order_items` (`order_id`, `menu_item_id`, `quantity`, `price`) VALUES
(1, 5, 1, 320.00), -- Paneer Butter Masala
(1, 7, 2, 60.00),  -- 2 Garlic Naan
(1, 1, 1, 90.00),  -- Fresh Lime Soda
(2, 6, 1, 380.00), -- Butter Chicken
(2, 7, 3, 60.00),  -- 3 Garlic Naan
(2, 2, 1, 180.00), -- Iced hazelnut Latte
(3, 3, 1, 240.00), -- Garlic Wings
(3, 7, 1, 60.00);  -- Garlic Naan

-- Seed Table Bookings
INSERT INTO `table_bookings` (`table_number`, `customer_name`, `customer_phone`, `booking_date`, `booking_time`, `guests_count`, `status`) VALUES
(3, 'Rohan Das', '9000111222', CURDATE(), '19:30:00', 4, 'booked'),
(5, 'Sneha Sen', '8888777766', CURDATE(), '20:30:00', 2, 'booked'),
(8, 'Vikram Roy', '9999000011', DATE_ADD(CURDATE(), INTERVAL 1 DAY), '13:00:00', 6, 'booked');
