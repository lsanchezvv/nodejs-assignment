import * as express from 'express';
import packageController from '../controllers/package.controller';

const router = express.Router();

router.get('/', packageController.getAll);
router.post('/', packageController.updatePackagePrice);
router.get('/:id/', packageController.getPackagePriceByMunicipality);

export default router;
