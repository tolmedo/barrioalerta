import type { RequestHandler } from 'express';
import { usuarioAutenticado } from '../middlewares/authHandler.js';
import * as service from '../services/demoService.js';

export const getReloj: RequestHandler = (_req, res) => {
  res.json(service.getReloj());
};

export const avanzarReloj: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await service.avanzarReloj(req.body?.horas, usuarioAutenticado(req).username));
  } catch (e) { next(e); }
};

export const controlarSla: RequestHandler = async (req, res, next) => {
  try {
    res.status(201).json(await service.controlarSlaAhora(usuarioAutenticado(req).username));
  } catch (e) { next(e); }
};
