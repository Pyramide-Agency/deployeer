import { getNginxConfig } from '../../utils/nginx';

export default defineEventHandler((event) => {
    const name = getRouterParam(event, 'name');
    if (!name) {
        throw createError({ statusCode: 400, statusMessage: 'Name is required' });
    }
    const content = getNginxConfig(name);
    if (!content) {
        throw createError({ statusCode: 404, statusMessage: 'Config not found' });
    }
    return { content };
});
