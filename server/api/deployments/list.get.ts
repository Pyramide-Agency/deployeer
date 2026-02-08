import { useDb } from '../../utils/db';

export default defineEventHandler((event) => {
    const query = getQuery(event);
    const projectId = query.projectId as string;

    const db = useDb();
    let deployments;

    if (projectId) {
        // Order by latest first
        deployments = db.prepare('SELECT id, status, createdAt, projectId FROM deployments WHERE projectId = ? ORDER BY createdAt DESC LIMIT 50').all(projectId);
    } else {
        deployments = db.prepare('SELECT id, status, createdAt, projectId FROM deployments ORDER BY createdAt DESC LIMIT 50').all();
    }

    return { deployments };
});
