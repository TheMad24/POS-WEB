import { Router } from 'express';
import health from './health.routes.js';
import auth from "./auth.routes.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { ROLES } from "../config/roles.js";
import categories from "./category.routes.js";
import products from "./product.routes.js";
import variants from "./variant.routes.js";
import stock from "./stock.routes.js";
import sales from "./sale.routes.js";
import reports from "./report.routes.js";

const router = Router();
router.use('/health', health);
router.use("/auth", auth);
router.use("/categories", categories);
router.use("/products", products);
router.use("/variants", variants);
router.use("/stock", stock);
router.use("/sales", sales);
router.use("/reports", reports);



export default router;