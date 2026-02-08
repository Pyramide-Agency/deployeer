import { useDb } from '../../utils/db';
import { getProcessStatus } from '../../utils/pm2';

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id');
    const db = useDb();

    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id) as any;

    if (!project) {
        throw createError({ statusCode: 404, statusMessage: 'Project not found' });
    }

    // Get current process status
    const status = await getProcessStatus(project.name);

    // Get generated nginx config if available
    // const nginxConfig = getNginxConfig(project.domain); 

    return { ...project, status, env: JSON.parse(project.env || '{}') };
});
