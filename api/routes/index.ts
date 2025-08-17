import * as express from 'express';
import packageRoutes from './package.routes';
import priceRoutes from './price.routes';

const router = express.Router();

router.use('/packages', packageRoutes);
router.use('/prices', priceRoutes);

export default router;
