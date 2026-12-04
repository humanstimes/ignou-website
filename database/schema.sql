-- =========================================================================
-- IGNOUS (ignous.in) - Plesk MySQL / MariaDB Database Schema
-- Optional SQL Schema (Note: The website also runs out-of-the-box with
-- zero-config indexed JSON/CSV storage in /data/ immediately upon upload!)
-- =========================================================================

CREATE TABLE IF NOT EXISTS `materials` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `sr_no` VARCHAR(32) DEFAULT NULL,
    `programme` VARCHAR(255) NOT NULL,
    `subject_code` VARCHAR(64) NOT NULL,
    `subject_name` VARCHAR(255) DEFAULT NULL,
    `medium` VARCHAR(64) DEFAULT 'English',
    `valid_for_session` VARCHAR(128) DEFAULT 'July 2026, January 2027',
    `max_marks` VARCHAR(32) DEFAULT '100.0',
    `weightage` VARCHAR(32) DEFAULT '30.0',
    `due_date_june` VARCHAR(64) DEFAULT NULL,
    `due_date_dec` VARCHAR(64) DEFAULT NULL,
    `last_modified` VARCHAR(64) DEFAULT NULL,
    `url` TEXT NOT NULL,
    `category` VARCHAR(64) DEFAULT 'Assignments',
    `youtube_url` VARCHAR(255) DEFAULT NULL,
    `is_paid_solved_in_app` TINYINT(1) DEFAULT 1,
    INDEX `idx_subject_code` (`subject_code`),
    INDEX `idx_programme` (`programme`(100)),
    INDEX `idx_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `posts` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL UNIQUE,
    `type` ENUM('post', 'page') DEFAULT 'post',
    `category` VARCHAR(64) DEFAULT 'PYQ',
    `programme` VARCHAR(64) DEFAULT 'ALL',
    `subject_code` VARCHAR(64) DEFAULT 'ALL',
    `thumbnail` VARCHAR(500) DEFAULT NULL,
    `youtube_url` VARCHAR(255) DEFAULT NULL,
    `excerpt` TEXT,
    `meta_title` VARCHAR(255) DEFAULT NULL,
    `meta_description` TEXT,
    `keywords` VARCHAR(500) DEFAULT NULL,
    `raw_html` LONGTEXT,
    `blocks_json` LONGTEXT,
    `status` VARCHAR(32) DEFAULT 'published',
    `views` INT UNSIGNED DEFAULT 0,
    `created_at` DATE DEFAULT NULL,
    `updated_at` DATE DEFAULT NULL,
    INDEX `idx_cat_type` (`category`, `type`),
    INDEX `idx_subj` (`subject_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL,
    `category` VARCHAR(64) DEFAULT 'Exams',
    `badge` VARCHAR(32) DEFAULT 'New',
    `date` DATE NOT NULL,
    `summary` TEXT,
    `official_url` VARCHAR(500) DEFAULT NULL,
    `is_pinned` TINYINT(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `support_tickets` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `ticket_code` VARCHAR(32) NOT NULL UNIQUE,
    `student_name` VARCHAR(128) NOT NULL,
    `email` VARCHAR(150) NOT NULL,
    `enrollment_no` VARCHAR(32) DEFAULT NULL,
    `programme` VARCHAR(64) DEFAULT NULL,
    `subject_code` VARCHAR(64) DEFAULT NULL,
    `category` VARCHAR(100) DEFAULT NULL,
    `subject` VARCHAR(255) NOT NULL,
    `message` TEXT NOT NULL,
    `status` VARCHAR(32) DEFAULT 'Open',
    `admin_reply` TEXT,
    `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
