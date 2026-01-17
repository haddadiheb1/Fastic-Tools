const mysql = require('mysql2/promise');
const path = require('path');

async function initializeDatabase() {
    try {
        console.log('🔄 Initializing MySQL database...');
        
        // Create connection without specifying database first
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '3306'),
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            multipleStatements: true
        });

        console.log('✅ Connected to MySQL server');

        // Create database
        await connection.execute('CREATE DATABASE IF NOT EXISTS fastic_tools');
        console.log('✅ Database created');
        
        // Close current connection and create new one with database specified
        await connection.end();
        
        const dbConnection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '3306'),
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'fastic_tools'
        });
        
        console.log('✅ Connected ato fastic_tools database');

        // Create shortened_links table
        await dbConnection.execute(`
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
            )
        `);
        console.log('✅ shortened_links table created');

        // Create link_clicks table
        await dbConnection.execute(`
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
            )
        `);
        console.log('✅ link_clicks table created');

        // Insert sample data
        await dbConnection.execute(`
            INSERT IGNORE INTO shortened_links (slug, original_url, click_count) VALUES
            ('53bbce', 'https://www.youtube.com/watch?v=SAqeh05uPaY', 0),
            ('4dd1f6', 'https://c4model.info/#what-is-the-c4-model', 0),
            ('mylink', 'https://www.semrush.com/analytics/keywordoverview/?q=sitemap+generator+for+blogger&db=us', 0)
        `);
        console.log('✅ Sample data inserted');

        // Test the connection to the new database
        const [tables] = await dbConnection.execute('SHOW TABLES');
        console.log('📋 Created tables:', tables.map(row => Object.values(row)[0]));

        await dbConnection.end();
        console.log('🎉 Database initialization completed successfully!');
        
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        process.exit(1);
    }
}

// Load environment variables
require('dotenv').config({ path: '.env.local' });

initializeDatabase();