import { Router } from "express";
import * as ctrl from "../controllers/stock.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { ROLES } from "../config/roles.js";
import { idParams } from "../validators/common.js";
import { stockQuery } from "../validators/stock.validators.js";

const router = Router();
router.use(authenticate);

const { ADMIN, SALESMAN, ECOM_SALESMAN } = ROLES;

router.get("/", authorize(ADMIN, SALESMAN, ECOM_SALESMAN), validate({ query: stockQuery }), ctrl.list);
router.get("/:id/movements", authorize(ADMIN), validate({ params: idParams }), ctrl.movements);

export default router;