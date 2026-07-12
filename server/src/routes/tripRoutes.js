import { Router } from 'express';
import {
  getTrips,
  createTrip,
  dispatch,
  complete,
  cancel,
  getAvailableVehicles,
} from '../controllers/tripController.js';

const router = Router();

router.get('/', getTrips);
router.get('/vehicles', getAvailableVehicles);
router.post('/', createTrip);
router.post('/:id/dispatch', dispatch);
router.post('/:id/complete', complete);
router.post('/:id/cancel', cancel);

export default router;
