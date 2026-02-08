import { runCommand } from './shell';

export const cloneRepo = async (repoUrl: string, destination: string) => {
    return runCommand(`git clone ${repoUrl} .`, destination);
};

export const pullRepo = async (path: string) => {
    return runCommand('git pull', path);
};

export const getGitInfo = async (path: string) => {
    const { stdout } = await runCommand('git log -1 --format=%H%n%an%n%s', path);
    const [hash, author, message] = stdout ? stdout.trim().split('\n') : ['', '', ''];
    return { hash, author, message };
};
