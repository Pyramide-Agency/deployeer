import { useDb } from '../../utils/db';

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id');
    const body = await readBody(event);
    const { buildCommand, startCommand, domain, env, port } = body;

    const db = useDb();

    try {
        db.prepare(`
        UPDATE projects 
        SET buildCommand = ?, startCommand = ?, domain = ?, env = ?, port = ?
        WHERE id = ?
      `).run(buildCommand, startCommand, domain, JSON.stringify(env || {}), port, id);

        return { success: true };
    } catch (e: any) {
        throw createError({ statusCode: 500, statusMessage: e.message });
    }
});
