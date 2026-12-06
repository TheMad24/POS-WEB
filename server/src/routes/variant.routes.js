import { Router } from "express";
import * as ctrl from "../controllers/variant.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { ROLES } from "../config/roles.js";
import { idParams } from "../validators/common.js";
import { updateVariantSchema } from "../validators/product.validators.js";

const router = Router();
router.use(authenticate);

router.patch("/:id", authorize(ROLES.ADMIN), validate({ params: idParams, body: updateVariantSchema }), ctrl.update);

export default router;