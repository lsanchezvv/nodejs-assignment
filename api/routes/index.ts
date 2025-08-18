import * as express from "express";
import packageRoutes from "./package.routes";
import priceRoutes from "./price.routes";

const router = express.Router();
/**
 * API versioning should be used for breaking changes with the new features.
 * For now, we'll just use the latest version.
 */
router.use("/packages", packageRoutes);
router.use("/prices", priceRoutes);

export default router;
