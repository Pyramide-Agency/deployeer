import { useDb } from '../../utils/db';

export default defineEventHandler((event) => {
    const db = useDb();

    try {
        const rows = db.prepare('SELECT * FROM settings').all() as any[];
        const settings: Record<string, string> = {};
        rows.forEach(row => {
            settings[row.key] = row.value;
        });
        return { settings };
    } catch (e: any) {
        // Table might not exist yet if db.ts not re-run? 
        // db.ts runs at module import, effectively singleton.
        // But adding table in db.ts only works if connection is fresh or we run exec again.
        // Since it's IF NOT EXISTS, it's fine.
        return { settings: {} };
    }
});
