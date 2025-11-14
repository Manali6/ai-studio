import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, '../../database.sqlite');
const uploadsPath = path.join(__dirname, '../../uploads');

// Ensure uploads directory exists
if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath, { recursive: true });
}

export const db = new Database(dbPath);

export function initDatabase() {
    // Enable foreign keys
    db.pragma('foreign_keys = ON');

    // Create users table
    db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

    // Create generations table
    db.exec(`
    CREATE TABLE IF NOT EXISTS generations (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      original_image TEXT NOT NULL,
      result_image TEXT NOT NULL,
      prompt TEXT NOT NULL,
      style TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'completed',
      error TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )
  `);

    // Create index on user_id for faster queries
    db.exec(`
    CREATE INDEX IF NOT EXISTS idx_generations_user_id 
    ON generations(user_id, created_at DESC)
  `);

    console.log('✅ Database initialized');
}

export interface User {
    id: string;
    name: string;
    email: string;
    password: string;
    created_at: string;
}

export interface Generation {
    id: string;
    user_id: string;
    original_image: string;
    result_image: string;
    prompt: string;
    style: string;
    status: 'pending' | 'completed' | 'failed';
    error?: string;
    created_at: string;
}
