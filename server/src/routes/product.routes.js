import { Router } from "express";
import * as ctrl from "../controllers/product.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validate } from "../middleware/validate.js";
import { ROLES } from "../config/roles.js";
import { idParams } from "../validators/common.js";
import {
  createProductSchema, updateProductSchema, createVariantSchema, listProductsQuery,
} from "../validators/product.validators.js";

const router = Router();
router.use(authenticate);

const { ADMIN, SALESMAN, ECOM_SALESMAN } = ROLES;
const staff = authorize(ADMIN, SALESMAN, ECOM_SALESMAN);

router.get("/", staff, validate({ query: listProductsQuery }), ctrl.list);
router.get("/:id", staff, validate({ params: idParams }), ctrl.get);
router.post("/", authorize(ADMIN), validate({ body: createProductSchema }), ctrl.create);
router.patch("/:id", authorize(ADMIN), validate({ params: idParams, body: updateProductSchema }), ctrl.update);
router.post("/:id/variants", authorize(ADMIN), validate({ params: idParams, body: createVariantSchema }), ctrl.addVariant);

export default router;