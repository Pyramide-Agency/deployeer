import Database from 'better-sqlite3';
import { join } from 'path';
import { mkdirSync } from 'fs';

const dataDir = './data';
mkdirSync(dataDir, { recursive: true });

const db = new Database(join(dataDir, 'deployeer.db'));

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT CHECK(type IN ('git', 'local')) NOT NULL,
    path TEXT NOT NULL,
    repoUrl TEXT,
    branch TEXT DEFAULT 'main',
    buildCommand TEXT,
    startCommand TEXT,
    domain TEXT,
    port INTEGER,
    env TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS deployments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    projectId INTEGER NOT NULL,
    status TEXT CHECK(status IN ('pending', 'building', 'success', 'failed')) DEFAULT 'pending',
    logs TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(projectId) REFERENCES projects(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

export const useDb = () => db;
