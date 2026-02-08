

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id');
    const db = useDb();
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);

    if (!project) {
        throw createError({ statusCode: 404, statusMessage: 'Project not found' });
    }

    // Create deployment record
    const deploymentId = db.prepare('INSERT INTO deployments (projectId, status) VALUES (?, ?)').run(id, 'building').lastInsertRowid.toString();

    // Start background process for deployment to allow immediate response?
    // Or wait? User asked for logs. Streaming logs might be better.
    // But for simplicity, we can just return the deploymentId and let frontend poll logs.

    (async () => {
        try {
            writeLog(deploymentId, `Starting deployment for ${project.name}...`);

            if (project.type === 'git') {
                writeLog(deploymentId, 'Pulling code...');
                await pullRepo(project.path);
            }

            writeLog(deploymentId, 'Installing dependencies...');
            await runCommand('npm install', project.path, deploymentId);

            if (project.buildCommand) {
                writeLog(deploymentId, 'Building project...');
                await runCommand(project.buildCommand, project.path, deploymentId);
            }

            writeLog(deploymentId, 'Starting process...');
            // Check if process exists and restart or start
            // For simplicity, stop/delete and start
            await deleteProcess(project.name);
            await startProcess(project.name, project.startCommand || 'npm start', project.path);

            if (project.domain && project.port) {
                writeLog(deploymentId, 'Configuring Nginx...');
                const nginxConfig = generateNginxConfig(project.domain, project.port);
                saveNginxConfig(project.domain, nginxConfig);
                await enableSite(project.domain);
                await reloadNginx();
            }

            db.prepare('UPDATE deployments SET status = ? WHERE id = ?').run('success', deploymentId);
            writeLog(deploymentId, 'Deployment successful!');
        } catch (e: any) {
            writeLog(deploymentId, `Deployment failed: ${e.message}`);
            db.prepare('UPDATE deployments SET status = ? WHERE id = ?').run('failed', deploymentId);
        }
    })();

    return { deploymentId };
});
