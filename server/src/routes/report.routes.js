import { Router } from "express";
import * as ctrl from "../controllers/report.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { ROLES } from "../config/roles.js";
import { summaryQuery } from "../validators/report.validators.js";

const router = Router();
router.use(authenticate, authorize(ROLES.ADMIN, ROLES.SALESMAN));

router.get("/summary", validate({ query: summaryQuery }), ctrl.summary);

export default router;