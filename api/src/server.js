import { app } from './app.js';
import { config } from './config.js';
import { connect, disconnect } from './db.js';

await connect();
const server = app.listen(config.port, config.host, () => console.log(`API ready on port ${config.port}`));
const stop = () => server.close(() => disconnect().then(() => process.exit(0)));
process.on('SIGTERM', stop);
process.on('SIGINT', stop);
