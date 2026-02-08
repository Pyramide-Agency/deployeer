import { readFileSync } from 'fs';

export default defineEventHandler((event) => {
    const query = getQuery(event);
    const path = query.path as string;

    if (!path) {
        throw createError({ statusCode: 400, statusMessage: 'Path is required' });
    }

    try {
        // Check if file is text? simplistic check or just try reading as utf-8
        const content = readFileSync(path, 'utf-8');
        return { content };
    } catch (e: any) {
        throw createError({ statusCode: 500, statusMessage: e.message });
    }
});
