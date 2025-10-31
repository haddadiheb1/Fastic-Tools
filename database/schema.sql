-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS fastic_tools;
USE fastic_tools;

-- Create shortened_links table
CREATE TABLE IF NOT EXISTS shortened_links (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(10) NOT NULL UNIQUE,
    original_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    click_count INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    INDEX idx_slug (slug),
    INDEX idx_created_at (created_at),
    INDEX idx_expires_at (expires_at)
);

-- Create link_clicks table for detailed analytics
CREATE TABLE IF NOT EXISTS link_clicks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(10) NOT NULL,
    clicked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    referer TEXT,
    FOREIGN KEY (slug) REFERENCES shortened_links(slug) ON DELETE CASCADE,
    INDEX idx_slug (slug),
    INDEX idx_clicked_at (clicked_at)
);