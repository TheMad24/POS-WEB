import { Router } from "express";
import * as ctrl from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.js";
import { authenticate } from "../middleware/authenticate.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { loginSchema } from "../validators/auth.validators.js";

const router = Router();

router.post("/login", loginLimiter, validate({ body: loginSchema }), ctrl.login);
router.post("/refresh", ctrl.refresh);
router.post("/logout", ctrl.logout);
router.post("/logout-all", authenticate, ctrl.logoutAll);
router.get("/me", authenticate, ctrl.me);

export default router;