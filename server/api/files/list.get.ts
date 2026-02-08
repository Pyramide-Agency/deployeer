import { readdirSync, statSync } from 'fs';
import { join } from 'path';

export default defineEventHandler((event) => {
    const query = getQuery(event);
    const path = query.path as string;

    if (!path) {
        throw createError({ statusCode: 400, statusMessage: 'Path is required' });
    }

    try {
        const files = readdirSync(path).map(file => {
            const fullPath = join(path, file);
            const isDirectory = statSync(fullPath).isDirectory();
            return {
                name: file,
                path: fullPath,
                isDirectory
            };
        });
        // Sort: directories first, then files
        files.sort((a, b) => {
            if (a.isDirectory && !b.isDirectory) return -1;
            if (!a.isDirectory && b.isDirectory) return 1;
            return a.name.localeCompare(b.name);
        });

        return { files };
    } catch (e: any) {
        throw createError({ statusCode: 500, statusMessage: e.message });
    }
});
