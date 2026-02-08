import { runCommand } from './shell';

export const enableSSL = async (domain: string, email: string) => {
    // certbot --nginx -d domain --non-interactive --agree-tos -m email
    const cmd = `certbot --nginx -d ${domain} --non-interactive --agree-tos -m ${email}`;
    return runCommand(cmd, '.');
};

export const renewSSL = async () => {
    return runCommand('certbot renew', '.');
};
