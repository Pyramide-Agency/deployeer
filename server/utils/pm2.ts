import { runCommand } from './shell';

export const startProcess = async (name: string, script: string, cwd: string, env: Record<string, string> = {}) => {
    // Convert env object to string "KEY=VALUE KEY2=VALUE2" or just pass logic
    // pm2 start "npm run start" --name "project-name" --cwd "/path/to/project"
    // But we might want to use ecosystem.config.js or just direct command
    // Simplest: pm2 start <script> --name <name> --cwd <cwd>
    // If script is npm run start, we use: pm2 start npm --name <name> --cwd <cwd> -- run start

    let command = `pm2 start "${script}" --name "${name}" --cwd "${cwd}"`;

    // Handling environment variables? PM2 can take --env <json> or we set them before command??
    // For now let's assume env are set in the project env vars

    return runCommand(command, cwd);
};

export const stopProcess = async (name: string) => {
    return runCommand(`pm2 stop "${name}"`, '.');
};

export const deleteProcess = async (name: string) => {
    return runCommand(`pm2 delete "${name}"`, '.');
};

export const getProcessStatus = async (name: string) => {
    const { stdout } = await runCommand(`pm2 describe "${name}" --json`, '.');
    try {
        const info = JSON.parse(stdout || '[]');
        return info[0]?.pm2_env?.status || 'stopped';
    } catch (e) {
        return 'stopped';
    }
};

export const restartProcess = async (name: string) => {
    return runCommand(`pm2 restart "${name}"`, '.');
}
