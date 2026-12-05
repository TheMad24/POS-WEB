import { Router } from "express";
import * as ctrl from "../controllers/category.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { ROLES } from "../config/roles.js";
import { idParams } from "../validators/common.js";
import {
  createCategorySchema, updateCategorySchema, listQuerySchema,
} from "../validators/category.validators.js";

const router = Router();
router.use(authenticate);

const { ADMIN, SALESMAN, ECOM_SALESMAN } = ROLES;

router.get("/", authorize(ADMIN, SALESMAN, ECOM_SALESMAN), validate({ query: listQuerySchema }), ctrl.list);
router.post("/", authorize(ADMIN), validate({ body: createCategorySchema }), ctrl.create);
router.patch("/:id", authorize(ADMIN), validate({ params: idParams, body: updateCategorySchema }), ctrl.update);
router.delete("/:id", authorize(ADMIN), validate({ params: idParams }), ctrl.remove);

export default router;