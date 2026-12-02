import { Router } from 'express';
import * as controller from '../controllers/fotoController.js';
import { subirFoto } from '../middlewares/subirFoto.js';

const router = Router();

router.post('/', subirFoto, controller.subirFoto);

export default router;
