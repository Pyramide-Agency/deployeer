import { listSites } from '../../utils/nginx';

export default defineEventHandler((event) => {
    try {
        const sites = listSites();
        return { sites };
    } catch (e: any) {
        return { sites: [], error: e.message };
    }
});
