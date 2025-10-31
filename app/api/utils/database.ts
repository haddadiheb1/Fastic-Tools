import mysql from 'mysql2/promise';
import { logger } from './logger';

// Database configuration interface
interface DatabaseConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
  connectionLimit: number;
}

// Database connection pool
let pool: mysql.Pool | null = null;

// Get database configuration from environment variables
function getDatabaseConfig(): DatabaseConfig {
  return {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'fastic_tools',
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
  };
}

// Initialize database connection pool
export function initializeDatabase(): mysql.Pool {
  if (pool) {
    return pool;
  }

  try {
    const config = getDatabaseConfig();
    
    pool = mysql.createPool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      waitForConnections: true,
      connectionLimit: config.connectionLimit,
      queueLimit: 0,
      // Enable multiple statements for complex queries if needed
      multipleStatements: false,
    });

    logger.info('Database connection pool initialized successfully');
    return pool;
  } catch (error) {
    logger.error(`Failed to initialize database connection pool: ${error}`);
    throw new Error('Database initialization failed');
  }
}

// Get database connection from pool
export async function getConnection(): Promise<mysql.PoolConnection> {
  try {
    if (!pool) {
      pool = initializeDatabase();
    }
    
    const connection = await pool.getConnection();
    return connection;
  } catch (error) {
    logger.error(`Failed to get database connection: ${error}`);
    throw new Error('Database connection failed');
  }
}

// Execute a query with parameters (prevents SQL injection)
export async function executeQuery<T = any>(
  query: string,
  params: any[] = []
): Promise<T> {
  let connection: mysql.PoolConnection | null = null;
  
  try {
    connection = await getConnection();
    
    logger.info(`Executing query: ${query.substring(0, 100)}...`);
    logger.info(`Query parameters: ${JSON.stringify(params)}`);
    
    const [results] = await connection.execute(query, params);
    
    logger.info('Query executed successfully');
    return results as T;
  } catch (error) {
    logger.error(`Query execution failed: ${error}`);
    logger.error(`Failed query: ${query}`);
    logger.error(`Failed parameters: ${JSON.stringify(params)}`);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// Execute a transaction with multiple queries
export async function executeTransaction(
  queries: Array<{ query: string; params: any[] }>
): Promise<any[]> {
  let connection: mysql.PoolConnection | null = null;
  
  try {
    connection = await getConnection();
    
    // Start transaction
    await connection.beginTransaction();
    
    const results: any[] = [];
    
    for (const { query, params } of queries) {
      logger.info(`Executing transaction query: ${query.substring(0, 100)}...`);
      const [result] = await connection.execute(query, params);
      results.push(result);
    }
    
    // Commit transaction
    await connection.commit();
    
    logger.info('Transaction completed successfully');
    return results;
  } catch (error) {
    if (connection) {
      await connection.rollback();
      logger.error('Transaction rolled back due to error');
    }
    
    logger.error(`Transaction failed: ${error}`);
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
}

// Test database connection
export async function testConnection(): Promise<boolean> {
  try {
    const connection = await getConnection();
    await connection.ping();
    connection.release();
    
    logger.info('Database connection test successful');
    return true;
  } catch (error) {
    logger.error(`Database connection test failed: ${error}`);
    return false;
  }
}

// Close database connection pool
export async function closeDatabase(): Promise<void> {
  if (pool) {
    try {
      await pool.end();
      pool = null;
      logger.info('Database connection pool closed');
    } catch (error) {
      logger.error(`Error closing database connection pool: ${error}`);
    }
  }
}

// Database health check
export async function getDatabaseHealth(): Promise<{
  status: 'healthy' | 'unhealthy';
  details: any;
}> {
  try {
    const connection = await getConnection();
    
    // Test basic connectivity
    await connection.ping();
    
    // Get connection pool status
    const poolStatus = {
      totalConnections: pool?.config.connectionLimit || 0,
      activeConnections: (pool as any)?._allConnections?.length || 0,
      freeConnections: (pool as any)?._freeConnections?.length || 0,
    };
    
    connection.release();
    
    return {
      status: 'healthy',
      details: {
        connected: true,
        pool: poolStatus,
        timestamp: new Date().toISOString(),
      },
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      details: {
        connected: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
    };
  }
}

// Utility function to escape SQL identifiers (table names, column names)
export function escapeIdentifier(identifier: string): string {
  return mysql.escapeId(identifier);
}

// Utility function to format SQL values (though parameterized queries are preferred)
export function escapeValue(value: any): string {
  return mysql.escape(value);
}