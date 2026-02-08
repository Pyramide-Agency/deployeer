import { useDb } from '../../utils/db';

export default defineEventHandler((event) => {
    const db = useDb();
    const stmt = db.prepare('SELECT * FROM projects ORDER BY createdAt DESC');
    const projects = stmt.all();
    return { projects };
});
