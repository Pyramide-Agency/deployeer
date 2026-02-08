import { useDb } from '../../utils/db';
import { cloneRepo } from '../../utils/git';
import { mkdirSync, existsSync } from 'fs';
import { join } from 'path';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    let { name, type, repoUrl, branch, buildCommand, startCommand, domain, path, env } = body;

    if (!name || !type) {
        throw createError({ statusCode: 400, statusMessage: 'Missing required fields' });
    }

    const db = useDb();

    // Get default directory if path not provided
    if (!path && type === 'git') {
        const setting = db.prepare('SELECT value FROM settings WHERE key = ?').get('defaultProjectDir') as any;
        if (setting && setting.value) {
            const { join } = await import('path');
            path = join(setting.value, name);
        } else {
            throw createError({ statusCode: 400, statusMessage: 'Path is required or set a Default Project Directory in Settings' });
        }
    }

    // Check if project path exists for local import
    if (type === 'local' && !existsSync(path)) {
        throw createError({ statusCode: 400, statusMessage: 'Path does not exist on server' });
    }

    // For git projects, ensure directory exists or create it
    if (type === 'git') {
        if (!existsSync(path)) {
            mkdirSync(path, { recursive: true });
            if (repoUrl) {
                await cloneRepo(repoUrl, path);
            }
        }
    }

    const stmt = db.prepare(`
    INSERT INTO projects (name, type, path, repoUrl, branch, buildCommand, startCommand, domain, env)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

    const info = stmt.run(name, type, path, repoUrl, branch || 'main', buildCommand, startCommand, domain, JSON.stringify(env || {}));

    return { id: info.lastInsertRowid, ...body };
});
