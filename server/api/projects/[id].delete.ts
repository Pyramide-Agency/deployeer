import { useDb } from '../../utils/db';
import { deleteProcess } from '../../utils/pm2';
import { runCommand } from '../../utils/shell';
import { existsSync, rmSync } from 'fs';

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id');
    const db = useDb();
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);

    if (!project) {
        throw createError({ statusCode: 404, statusMessage: 'Project not found' });
    }

    // Stop and delete PM2 process
    await deleteProcess(project.name);

    // Remove Nginx config?
    if (project.domain) {
        // Logic to remove nginx config (omitted for safety or added later)
        // await runCommand(`rm /etc/nginx/sites-available/${project.domain}`, '.');
        // await runCommand(`rm /etc/nginx/sites-enabled/${project.domain}`, '.');
        // await reloadNginx();
    }

    // Remove git folder if type is git?
    // Be careful with deletion. Maybe just remove from DB for now.
    // User said "manage... accounts", "deploy project".
    // If we remove from DB, we lose track.

    db.prepare('DELETE FROM projects WHERE id = ?').run(id);

    return { success: true };
});
