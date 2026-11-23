import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import pinoHttp from 'pino-http';
import routes from './routes/index.js';
import {env} from './config/env.js';
import {logger} from './utils/Logger.js';
import {notFound, errorHandler} from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({limit: '1mb'}));
app.use(cookieParser());
app.use(pinoHttp({ logger }));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;