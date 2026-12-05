import app from './app.js';
import {env} from './config/env.js';
import {connectDB, disconnectDB} from './config/db.js';
import {logger} from './utils/Logger.js';
import "./models/Product.js";
import "./models/Variant.js";
import "./models/StockMovement.js";

try {
    await connectDB();
} catch (err) {
    logger.error({ err }, "Failed to connect to MongoDB");
    process.exit(1);
}

const server = app.listen(env.PORT, () => logger.info('API on port ${env.PORT}'));

async function shutdown(signal) {
    logger.info('Shutting down....');
    server.close(async () => {
        await disconnectDB();
        process.exit(0);
    });
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);