import { saveNginxConfig, reloadNginx } from '../../utils/nginx';

export default defineEventHandler(async (event) => {
    const name = getRouterParam(event, 'name');
    const body = await readBody(event);
    const { content } = body;

    if (!name || !content) {
        throw createError({ statusCode: 400, statusMessage: 'Name and content are required' });
    }

    const result = saveNginxConfig(name, content);
    if (!result.success) {
        throw createError({ statusCode: 500, statusMessage: result.error });
    }

    await reloadNginx();

    return { success: true };
});
