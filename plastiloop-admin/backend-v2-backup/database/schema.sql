-- PlastiLoop database schema (MySQL 8). Creates empty tables only; no data is inserted.
CREATE DATABASE IF NOT EXISTS plastiloop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE plastiloop;

-- People who can log in to this admin dashboard. Passwords are stored as bcrypt hashes, never as plain text.
CREATE TABLE IF NOT EXISTS administrators (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Residents who submit pickup requests (from the mobile app).
CREATE TABLE IF NOT EXISTS users (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  full_name  VARCHAR(100) NOT NULL,
  email      VARCHAR(255) NOT NULL UNIQUE,
  phone      VARCHAR(20)  NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- One row per pickup request. user_id says who submitted it; reviewed_by says which administrator decided it.
CREATE TABLE IF NOT EXISTS pickup_requests (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNSIGNED NOT NULL,
  material_type  ENUM('PET bottles', 'Hard plastic', 'Mixed plastic') NOT NULL,
  estimated_kg   DECIMAL(6,2) NOT NULL,
  pickup_address VARCHAR(255) NOT NULL,
  notes          VARCHAR(500) NULL,
  status         ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  reviewed_by    INT UNSIGNED NULL,
  reviewed_at    TIMESTAMP NULL DEFAULT NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_estimated_kg CHECK (estimated_kg > 0),
  CONSTRAINT fk_request_user  FOREIGN KEY (user_id)     REFERENCES users (id)          ON DELETE RESTRICT,
  CONSTRAINT fk_request_admin FOREIGN KEY (reviewed_by) REFERENCES administrators (id) ON DELETE SET NULL,
  INDEX idx_status_created (status, created_at)
) ENGINE=InnoDB;
