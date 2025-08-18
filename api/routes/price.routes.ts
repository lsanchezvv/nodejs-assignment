import * as express from "express";
import priceController from "../controllers/price.controller";

const router = express.Router();

/**
 * Using packageId for consistency
 */
router.get("/:packageId", priceController.getPackagePrice);
router.get("/:packageId/:year", priceController.getPriceHistory);
router.get("/:packageId/:year/:municipality", priceController.getPriceHistory);
router.post("/", priceController.updatePackagePrice);

export default router;
