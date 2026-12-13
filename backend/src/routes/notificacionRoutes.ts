import { Router } from 'express';
import * as controller from '../controllers/notificacionController.js';

const router = Router();

router.get('/', controller.getMias);
router.patch('/', controller.marcarTodasLeidas);
router.get('/simuladas', controller.getSimuladas);
router.patch('/:id', controller.marcarLeida);

export default router;
