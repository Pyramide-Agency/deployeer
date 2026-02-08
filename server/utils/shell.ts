import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

import { writeLog } from './logger';

export const runCommand = async (command: string, cwd: string, logId?: string) => {
    try {
        if (logId) writeLog(logId, `> ${command}`);
        const { stdout, stderr } = await execAsync(command, { cwd });
        if (logId) {
            if (stdout) writeLog(logId, stdout);
            if (stderr) writeLog(logId, stderr);
        }
        return { success: true, stdout, stderr };
    } catch (error: any) {
        if (logId) {
            writeLog(logId, error.stdout || '');
            writeLog(logId, error.stderr || error.message);
        }
        return { success: false, stdout: error.stdout, stderr: error.stderr || error.message };
    }
};
