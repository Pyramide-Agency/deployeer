import { Client } from 'pg';
import { useDb } from '../../utils/db';

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const projectId = query.projectId as string;

    if (!projectId) {
        throw createError({ statusCode: 400, statusMessage: 'Project ID is required' });
    }

    const db = useDb();
    const project = db.prepare('SELECT env FROM projects WHERE id = ?').get(projectId) as any;

    if (!project) {
        throw createError({ statusCode: 404, statusMessage: 'Project not found' });
    }

    const env = JSON.parse(project.env || '{}');
    const connectionString = env.DATABASE_URL;

    if (!connectionString) {
        throw createError({ statusCode: 400, statusMessage: 'DATABASE_URL not found in project environment variables' });
    }

    const client = new Client({ connectionString });

    try {
        await client.connect();
        const res = await client.query(`
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        ORDER BY table_name;
      `);
        return { tables: res.rows.map(r => r.table_name) };
    } catch (e: any) {
        throw createError({ statusCode: 500, statusMessage: e.message });
    } finally {
        await client.end();
    }
});
