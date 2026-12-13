import type { RequestHandler } from 'express';
import { usuarioAutenticado } from '../middlewares/authHandler.js';
import * as service from '../services/notificacionService.js';

export const getMias: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.getMias(usuarioAutenticado(req).username));
  } catch (e) { next(e); }
};

export const marcarTodasLeidas: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.marcarTodasLeidas(req.body ?? {}, usuarioAutenticado(req).username));
  } catch (e) { next(e); }
};

export const marcarLeida: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.marcarLeida(req.params.id, req.body ?? {}, usuarioAutenticado(req).username));
  } catch (e) { next(e); }
};

export const getSimuladas: RequestHandler = async (req, res, next) => {
  try {
    res.json(await service.getSimuladas(usuarioAutenticado(req).username));
  } catch (e) { next(e); }
};
