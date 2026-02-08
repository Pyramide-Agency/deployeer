import { useDb } from '../../utils/db';

export default defineEventHandler((event) => {
    const db = useDb();

    const projectsCount = db.prepare('SELECT COUNT(*) as count FROM projects').get().count;
    const deploymentsCount = db.prepare('SELECT COUNT(*) as count FROM deployments').get().count;
    const recentDeployments = db.prepare(`
    SELECT d.id, d.status, d.createdAt, p.name as projectName 
    FROM deployments d 
    JOIN projects p ON d.projectId = p.id 
    ORDER BY d.createdAt DESC 
    LIMIT 5
  `).all();

    return {
        projectsCount,
        deploymentsCount,
        recentDeployments
    };
});
