import { Router } from 'express';
import { calculateEmiHandler, healthHandler } from '../controllers/emi.controller.js';

const router = Router();

router.get('/health', healthHandler);
router.post('/emi/calculate', calculateEmiHandler);

export default router;
