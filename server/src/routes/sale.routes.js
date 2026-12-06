import { Router } from "express";
import * as ctrl from "../controllers/sale.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { ROLES } from "../config/roles.js";
import { idParams } from "../validators/common.js";
import { checkoutSchema, salesQuery } from "../validators/sale.validators.js";

const router = Router();
router.use(authenticate, authorize(ROLES.ADMIN, ROLES.SALESMAN));

router.post("/", validate({ body: checkoutSchema }), ctrl.create);
router.get("/", validate({ query: salesQuery }), ctrl.list);
router.get("/:id", validate({ params: idParams }), ctrl.get);

export default router;