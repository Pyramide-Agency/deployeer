import { useDb } from '../../utils/db';

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const settings = body; // Expects object { key: value }

    const db = useDb();
    const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');

    const insertMany = db.transaction((settings: Record<string, string>) => {
        for (const [key, value] of Object.entries(settings)) {
            stmt.run(key, value);
        }
    });

    try {
        insertMany(settings);
        return { success: true };
    } catch (e: any) {
        throw createError({ statusCode: 500, statusMessage: e.message });
    }
});
