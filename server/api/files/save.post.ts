import { writeFileSync } from 'fs';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { path, content } = body;

    if (!path || content === undefined) {
        throw createError({ statusCode: 400, statusMessage: 'Path and content are required' });
    }

    try {
        writeFileSync(path, content);
        return { success: true };
    } catch (e: any) {
        throw createError({ statusCode: 500, statusMessage: e.message });
    }
});
