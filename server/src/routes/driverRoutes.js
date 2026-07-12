import { Router } from 'express';
import {
  getDrivers,
  getEligibleDrivers,
  createDriver,
  updateDriverStatus,
  getTripCompletion,
} from '../controllers/driverController.js';

const router = Router();

// IMPORTANT: /eligible must be registered BEFORE /:id routes
router.get('/eligible', getEligibleDrivers);
router.get('/:id/trip-completion', getTripCompletion);

router.get('/', getDrivers);
router.post('/', createDriver);
router.patch('/:id/status', updateDriverStatus);

export default router;
