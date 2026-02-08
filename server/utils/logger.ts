import { appendFileSync, mkdirSync, readFileSync, existsSync } from 'fs';
import { join } from 'path';

const LOGS_DIR = './data/logs';
mkdirSync(LOGS_DIR, { recursive: true });

export const writeLog = (id: string, message: string) => {
    const file = join(LOGS_DIR, `${id}.log`);
    appendFileSync(file, message + '\n');
};

export const readLog = (id: string) => {
    const file = join(LOGS_DIR, `${id}.log`);
    if (existsSync(file)) {
        return readFileSync(file, 'utf-8');
    }
    return '';
};
