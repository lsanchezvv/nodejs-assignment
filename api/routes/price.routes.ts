import * as express from 'express';
import priceController from '../controllers/price.controller';

const router = express.Router();

router.get('/:packageName/:year/:municipality', priceController.getPriceHistory);

export default router;
