import { Router } from 'express';
import { bfhlController } from '../controllers/bfhl.controller';
import { validateBfhlRequest } from '../middlewares/validation.middleware';

const router = Router();

router.post('/', validateBfhlRequest, bfhlController.processRequest);
router.get('/status/:correlationId', bfhlController.getTaskStatus);

export default router;
