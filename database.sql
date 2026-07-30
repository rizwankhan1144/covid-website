-- ============================================
-- COVID-19 TRACKER - DATABASE SCHEMA
-- Run this SQL to create the database and tables
-- ============================================

CREATE DATABASE IF NOT EXISTS covid_tracker CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE covid_tracker;

-- ============================================
-- TABLE: global_stats
-- Stores daily global COVID-19 statistics
-- ============================================
CREATE TABLE IF NOT EXISTS global_stats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date_recorded DATE NOT NULL,
    total_cases BIGINT NOT NULL DEFAULT 0,
    today_cases INT NOT NULL DEFAULT 0,
    total_deaths BIGINT NOT NULL DEFAULT 0,
    today_deaths INT NOT NULL DEFAULT 0,
    total_recovered BIGINT NOT NULL DEFAULT 0,
    today_recovered INT NOT NULL DEFAULT 0,
    active_cases BIGINT NOT NULL DEFAULT 0,
    critical_cases INT NOT NULL DEFAULT 0,
    total_tests BIGINT NOT NULL DEFAULT 0,
    population BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_date (date_recorded)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: country_stats
-- Stores daily statistics for each country
-- ============================================
CREATE TABLE IF NOT EXISTS country_stats (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date_recorded DATE NOT NULL,
    country_name VARCHAR(100) NOT NULL,
    country_code VARCHAR(10) NOT NULL,
    continent VARCHAR(50),
    flag_url VARCHAR(255),
    total_cases BIGINT NOT NULL DEFAULT 0,
    today_cases INT NOT NULL DEFAULT 0,
    total_deaths BIGINT NOT NULL DEFAULT 0,
    today_deaths INT NOT NULL DEFAULT 0,
    total_recovered BIGINT NOT NULL DEFAULT 0,
    today_recovered INT NOT NULL DEFAULT 0,
    active_cases BIGINT NOT NULL DEFAULT 0,
    critical_cases INT NOT NULL DEFAULT 0,
    total_tests BIGINT NOT NULL DEFAULT 0,
    population BIGINT NOT NULL DEFAULT 0,
    cases_per_million DECIMAL(12,2) DEFAULT 0,
    deaths_per_million DECIMAL(12,2) DEFAULT 0,
    tests_per_million DECIMAL(12,2) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_country_date (date_recorded, country_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: historical_data
-- Stores historical trend data
-- ============================================
CREATE TABLE IF NOT EXISTS historical_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    date_recorded DATE NOT NULL,
    country_code VARCHAR(10) DEFAULT 'GLOBAL',
    cases BIGINT NOT NULL DEFAULT 0,
    deaths BIGINT NOT NULL DEFAULT 0,
    recovered BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_history (date_recorded, country_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: subscribers
-- Stores newsletter subscribers
-- ============================================
CREATE TABLE IF NOT EXISTS subscribers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('active', 'unsubscribed') DEFAULT 'active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- TABLE: api_logs
-- Logs API requests for monitoring
-- ============================================
CREATE TABLE IF NOT EXISTS api_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    endpoint VARCHAR(255) NOT NULL,
    status_code INT,
    response_time_ms INT,
    records_count INT,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================
-- INDEXES for better query performance
-- ============================================
CREATE INDEX idx_country_date ON country_stats(date_recorded);
CREATE INDEX idx_country_name ON country_stats(country_name);
CREATE INDEX idx_continent ON country_stats(continent);
CREATE INDEX idx_global_date ON global_stats(date_recorded);
CREATE INDEX idx_history_date ON historical_data(date_recorded);
