-- ============================================================
-- NEXIFY FREELANCE MARKETPLACE - DATABASE SCHEMA (FIXED)
-- ============================================================
-- Demo password for ALL seed users: password123
-- Hash below is correct bcrypt hash for "password123"

CREATE DATABASE IF NOT EXISTS nexify_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE nexify_db;

-- Drop in safe order
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS Reviews;
DROP TABLE IF EXISTS Messages;
DROP TABLE IF EXISTS Payments;
DROP TABLE IF EXISTS Bids;
DROP TABLE IF EXISTS ProjectSkills;
DROP TABLE IF EXISTS Projects;
DROP TABLE IF EXISTS DeveloperSkills;
DROP TABLE IF EXISTS Developer;
DROP TABLE IF EXISTS Client;
DROP TABLE IF EXISTS Skills;
DROP TABLE IF EXISTS Users;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- USERS
-- ============================================================
CREATE TABLE Users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('client', 'freelancer', 'admin') NOT NULL DEFAULT 'freelancer',
  avatar_url VARCHAR(500) DEFAULT NULL,
  bio TEXT DEFAULT NULL,
  location VARCHAR(100) DEFAULT NULL,
  hourly_rate DECIMAL(10,2) DEFAULT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- DEVELOPER (FREELANCER PROFILE)
-- ============================================================
CREATE TABLE Developer (
  developer_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  portfolio_url VARCHAR(500) DEFAULT NULL,
  github_url VARCHAR(500) DEFAULT NULL,
  linkedin_url VARCHAR(500) DEFAULT NULL,
  experience_years INT DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0.00,
  total_reviews INT DEFAULT 0,
  completed_projects INT DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- CLIENT
-- ============================================================
CREATE TABLE Client (
  client_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  company_name VARCHAR(200) DEFAULT NULL,
  website_url VARCHAR(500) DEFAULT NULL,
  industry VARCHAR(100) DEFAULT NULL,
  total_projects_posted INT DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- SKILLS
-- ============================================================
CREATE TABLE Skills (
  skill_id INT AUTO_INCREMENT PRIMARY KEY,
  skill_name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(100) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- DEVELOPER SKILLS
-- ============================================================
CREATE TABLE DeveloperSkills (
  developer_id INT NOT NULL,
  skill_id INT NOT NULL,
  proficiency ENUM('beginner','intermediate','expert') DEFAULT 'intermediate',
  PRIMARY KEY (developer_id, skill_id),
  FOREIGN KEY (developer_id) REFERENCES Developer(developer_id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES Skills(skill_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PROJECTS
-- ============================================================
CREATE TABLE Projects (
  project_id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  title VARCHAR(300) NOT NULL,
  description TEXT NOT NULL,
  budget_min DECIMAL(10,2) NOT NULL,
  budget_max DECIMAL(10,2) NOT NULL,
  deadline DATE DEFAULT NULL,
  max_bids INT NOT NULL DEFAULT 6,
  status ENUM('open','in_progress','completed','cancelled') DEFAULT 'open',
  category VARCHAR(100) DEFAULT NULL,
  accepted_bid_id INT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_status (status),
  INDEX idx_category (category),
  INDEX idx_client (client_id),
  FOREIGN KEY (client_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PROJECT SKILLS
-- ============================================================
CREATE TABLE ProjectSkills (
  project_id INT NOT NULL,
  skill_id INT NOT NULL,
  PRIMARY KEY (project_id, skill_id),
  FOREIGN KEY (project_id) REFERENCES Projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES Skills(skill_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- BIDS
-- ============================================================
CREATE TABLE Bids (
  bid_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  freelancer_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  delivery_days INT NOT NULL,
  cover_letter TEXT NOT NULL,
  status ENUM('pending','accepted','rejected','withdrawn') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_bid (project_id, freelancer_id),
  INDEX idx_freelancer (freelancer_id),
  FOREIGN KEY (project_id) REFERENCES Projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (freelancer_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- MESSAGES
-- ============================================================
CREATE TABLE Messages (
  message_id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  project_id INT DEFAULT NULL,
  content TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sender (sender_id),
  INDEX idx_receiver (receiver_id),
  FOREIGN KEY (sender_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (receiver_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (project_id) REFERENCES Projects(project_id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- PAYMENTS
-- ============================================================
CREATE TABLE Payments (
  payment_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  client_id INT NOT NULL,
  freelancer_id INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('pending','processing','completed','refunded') DEFAULT 'pending',
  payment_method VARCHAR(50) DEFAULT 'stripe',
  transaction_id VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES Projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (client_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (freelancer_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- REVIEWS
-- ============================================================
CREATE TABLE Reviews (
  review_id INT AUTO_INCREMENT PRIMARY KEY,
  project_id INT NOT NULL,
  reviewer_id INT NOT NULL,
  reviewee_id INT NOT NULL,
  rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_review (project_id, reviewer_id),
  FOREIGN KEY (project_id) REFERENCES Projects(project_id) ON DELETE CASCADE,
  FOREIGN KEY (reviewer_id) REFERENCES Users(user_id) ON DELETE CASCADE,
  FOREIGN KEY (reviewee_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- SEED DATA
-- ============================================================

-- Skills
INSERT INTO Skills (skill_name, category) VALUES
('React','Frontend'),('Node.js','Backend'),('Python','Backend'),
('MySQL','Database'),('MongoDB','Database'),('Vue.js','Frontend'),
('Angular','Frontend'),('PHP','Backend'),('Laravel','Backend'),
('WordPress','CMS'),('Graphic Design','Design'),('UI/UX Design','Design'),
('Mobile Development','Mobile'),('iOS','Mobile'),('Android','Mobile'),
('Machine Learning','AI/ML'),('Data Science','AI/ML'),('DevOps','Infrastructure'),
('AWS','Infrastructure'),('Docker','Infrastructure'),('Figma','Design'),
('Tailwind CSS','Frontend'),('TypeScript','Frontend'),('Java','Backend'),
('SEO','Marketing'),('Content Writing','Writing'),('Copywriting','Writing');

-- ============================================================
-- DEMO USERS
-- password_hash below = bcrypt hash of "password123" (10 rounds)
-- Generated fresh with: bcrypt.hashSync('password123', 10)
-- ============================================================
INSERT INTO Users (username, email, password_hash, role, bio, location, hourly_rate) VALUES
('john_client',   'john@example.com',  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'client',     'Tech startup founder looking for talented freelancers.', 'New York, USA', NULL),
('alice_dev',     'alice@example.com', '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'freelancer', 'Full-stack developer with 5 years of experience in React and Node.js.', 'San Francisco, USA', 75.00),
('bob_design',    'bob@example.com',   '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'freelancer', 'UI/UX designer passionate about beautiful interfaces.', 'London, UK', 60.00),
('sara_ml',       'sara@example.com',  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'freelancer', 'Machine learning engineer specializing in NLP and computer vision.', 'Toronto, Canada', 90.00),
('mike_client',   'mike@example.com',  '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'client',     'E-commerce entrepreneur scaling digital products.', 'Chicago, USA', NULL);

-- Developer profiles
INSERT INTO Developer (user_id, experience_years, rating, total_reviews, completed_projects) VALUES
(2, 5, 4.8, 24, 31),
(3, 3, 4.6, 18, 22),
(4, 7, 4.9, 41, 55);

-- Client profiles
INSERT INTO Client (user_id, company_name, industry, total_projects_posted) VALUES
(1, 'TechLaunch Inc.', 'Technology', 5),
(5, 'ShopNow Ltd.',    'E-commerce', 3);

-- Developer Skills
INSERT INTO DeveloperSkills (developer_id, skill_id, proficiency) VALUES
(1,1,'expert'),(1,2,'expert'),(1,4,'intermediate'),(1,23,'expert'),
(2,11,'expert'),(2,12,'expert'),(2,21,'expert'),
(3,16,'expert'),(3,17,'expert'),(3,3,'expert');

-- Demo Projects (all 'open' so freelancers can see them)
INSERT INTO Projects (client_id, title, description, budget_min, budget_max, deadline, max_bids, status, category) VALUES
(1, 'Build a React E-commerce Website',
 'Need a modern e-commerce website with product listing, cart, checkout, and Stripe payment integration. Must be fully responsive and SEO optimized. Tech stack: React, Node.js, MySQL.',
 1500.00, 3000.00, DATE_ADD(CURDATE(), INTERVAL 30 DAY), 6, 'open', 'Web Development'),

(1, 'Mobile App for Food Delivery',
 'Looking for an experienced mobile developer to build iOS and Android food delivery app similar to UberEats. Features: real-time tracking, payments, push notifications, driver app.',
 5000.00, 10000.00, DATE_ADD(CURDATE(), INTERVAL 60 DAY), 6, 'open', 'Mobile Development'),

(5, 'UI/UX Design for SaaS Dashboard',
 'Need a complete UI/UX design system for our B2B SaaS product. Deliverables: wireframes, high-fidelity mockups, design system, Figma files, interactive prototype.',
 800.00, 1500.00, DATE_ADD(CURDATE(), INTERVAL 21 DAY), 6, 'open', 'Design'),

(1, 'Machine Learning Chatbot Integration',
 'Integrate an AI chatbot into our existing platform using OpenAI GPT APIs. Need context-aware conversations, conversation memory, admin dashboard to monitor chats, and usage analytics.',
 2000.00, 4000.00, DATE_ADD(CURDATE(), INTERVAL 45 DAY), 6, 'open', 'AI/ML'),

(5, 'WordPress Blog Setup and SEO',
 'Set up a professional WordPress blog with custom theme, 10 initial SEO-optimized articles, Google Analytics integration, and sitemap. Must achieve >90 PageSpeed score.',
 300.00, 600.00, DATE_ADD(CURDATE(), INTERVAL 14 DAY), 6, 'open', 'Content & SEO'),

(1, 'Node.js REST API Development',
 'Build a scalable REST API for our mobile app. Endpoints needed: user auth, products, orders, payments, notifications. Must include Swagger docs, unit tests, and Docker deployment.',
 1200.00, 2500.00, DATE_ADD(CURDATE(), INTERVAL 25 DAY), 6, 'open', 'Web Development');

-- Demo Bids
INSERT INTO Bids (project_id, freelancer_id, amount, delivery_days, cover_letter, status) VALUES
(1, 2, 2200.00, 25, 'I have extensive experience building React e-commerce platforms. I have built 10+ similar projects and can deliver within your timeline with high quality code and full test coverage.', 'pending'),
(1, 3, 2500.00, 28, 'As a UI/UX expert turned full-stack developer, I can ensure both great design and solid functionality for your e-commerce platform. I will include free post-launch support.', 'pending'),
(3, 3, 1200.00, 18, 'SaaS dashboard design is my specialty. I have designed 20+ B2B products and can deliver a complete Figma system with component library within 18 days.', 'pending');

-- Messages
INSERT INTO Messages (sender_id, receiver_id, project_id, content) VALUES
(1, 2, 1, 'Hi Alice, I saw your bid on my React project. Can we discuss the timeline?'),
(2, 1, 1, 'Sure! I am available for a call anytime. The 25-day estimate is conservative, I can likely finish sooner.'),
(1, 2, 1, 'Great! Let us schedule a call for tomorrow. Looking forward to working with you.');

-- Review
INSERT INTO Reviews (project_id, reviewer_id, reviewee_id, rating, comment) VALUES
(1, 1, 4, 5, 'Outstanding work! Sara delivered exceptional quality and was very communicative throughout the project.');

-- ============================================================
-- VERIFY: Run these to check data loaded correctly
-- SELECT COUNT(*) as user_count FROM Users;
-- SELECT COUNT(*) as project_count FROM Projects;
-- SELECT * FROM Projects WHERE status = 'open';
-- ============================================================

-- ============================================================
-- NOTIFICATIONS TABLE (NEW FEATURE)
-- ============================================================
CREATE TABLE IF NOT EXISTS Notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  link VARCHAR(500) DEFAULT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id),
  INDEX idx_read (is_read),
  FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sample notifications
INSERT INTO Notifications (user_id, type, title, message, link) VALUES
(2, 'bid_accepted', 'Bid Accepted!', 'Your bid on "Build a React E-commerce Website" has been accepted!', '/dashboard'),
(1, 'new_bid', 'New Bid Received', 'Alice submitted a bid of $2,200 on your project', '/projects/1');
