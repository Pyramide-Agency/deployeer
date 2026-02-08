import { runCommand } from './shell';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';

const SITES_AVAILABLE = '/etc/nginx/sites-available';
const SITES_ENABLED = '/etc/nginx/sites-enabled';

export const generateNginxConfig = (domain: string, port: number) => {
    return `server {
    listen 80;
    server_name ${domain};

    location / {
        proxy_pass http://localhost:${port};
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}`;
};

export const saveNginxConfig = (name: string, content: string) => {
    const path = join(SITES_AVAILABLE, name);
    // Need sudo? The app is expected to run as root or have permissions
    // Writing to /etc/nginx usually requires root.
    // We can write to a temp file and move it with sudo if needed, or assume process has rights.
    // For now, assuming process has write access or use 'sudo tee' via shell if needed?
    // User said "require root/sudo privileges". If node runs as root, fs.writeFileSync works.
    // If not, we need 'sudo tee'.

    // Let's try fs first, if it fails, maybe use shell command?
    // But standard way for these tools is running the whole app as root or with sudo.
    try {
        writeFileSync(path, content);
        return { success: true };
    } catch (e: any) {
        // Fallback to sudo tee if permission denied?
        // echo 'content' | sudo tee /path/to/file
        // Escape content carefully!
        return { success: false, error: e.message };
    }
};

export const enableSite = async (name: string) => {
    const source = join(SITES_AVAILABLE, name);
    const target = join(SITES_ENABLED, name);
    // ln -s source target
    return runCommand(`ln -sf ${source} ${target}`, '.');
};

export const reloadNginx = async () => {
    return runCommand('nginx -s reload', '.');
};

export const getNginxConfig = (name: string) => {
    const path = join(SITES_AVAILABLE, name);
    if (existsSync(path)) {
        return readFileSync(path, 'utf-8');
    }
    return null;
};

export const listSites = () => {
    if (existsSync(SITES_AVAILABLE)) {
        // readdirSync to list files
        const { readdirSync } = require('fs');
        return readdirSync(SITES_AVAILABLE);
    }
    return [];
};
