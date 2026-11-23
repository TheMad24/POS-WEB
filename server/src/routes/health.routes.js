import {Router} from 'express';
import mongoose from 'mongoose';

const router = Router();

router.get('/', async (req, res) => {
    const dbup = mongoose.connection.readyState === 1;
    res.status(dbup ? 200 : 503).json({ success: true, data : { status : dbup ? "ok" : "db_down" } });
});

export default router;