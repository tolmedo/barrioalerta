import type { RequestHandler } from 'express';
import { BadRequestError } from '../errors/AppError.js';

/** Devuelve la ruta con la que después se reporta o se resuelve el incidente. */
export const subirFoto: RequestHandler = (req, res, next) => {
  if (!req.file) return next(new BadRequestError('Falta la foto (campo "foto")'));
  res.status(201).json({ rutaFoto: `fotos/${req.file.filename}` });
};
