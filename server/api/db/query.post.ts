import { Client } from 'pg';
import { useDb } from '../../utils/db';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { projectId, query } = body;

    if (!projectId || !query) {
        throw createError({ statusCode: 400, statusMessage: 'Project ID and Query are required' });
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
        const res = await client.query(query);
        return { rows: res.rows, fields: res.fields.map((f: any) => f.name) };
    } catch (e: any) {
        throw createError({ statusCode: 500, statusMessage: e.message });
    } finally {
        await client.end();
    }
});
