import { useDb } from '../../utils/db';
import { readLog } from '../../utils/logger';

export default defineEventHandler((event) => {
    const id = getRouterParam(event, 'id');
    const db = useDb();

    if (!id) {
        throw createError({ statusCode: 400, statusMessage: 'ID is required' });
    }

    const deployment = db.prepare('SELECT * FROM deployments WHERE id = ?').get(id);

    if (!deployment) {
        throw createError({ statusCode: 404, statusMessage: 'Deployment not found' });
    }

    // Logs might be in DB or file. We used writeLog(id, ...) which writes to file.
    // We should read from file.
    const logs = readLog(id);

    return { ...deployment, logs };
});
