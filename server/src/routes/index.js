import { Router } from 'express';
import health from './health.routes.js';
import auth from "./auth.routes.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { ROLES } from "../config/roles.js";

const router = Router();
router.use('/health', health);
router.use("/auth", auth);





export default router;