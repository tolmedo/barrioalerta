import { Router } from 'express';
import * as controller from '../controllers/demoController.js';

const router = Router();

router.get('/reloj', controller.getReloj);
router.post('/reloj/avances', controller.avanzarReloj);
router.post('/controles-sla', controller.controlarSla);

export default router;
