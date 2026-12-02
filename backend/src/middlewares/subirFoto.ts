import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import type { RequestHandler } from 'express';
import multer from 'multer';
import { BadRequestError } from '../errors/AppError.js';

/** Las fotos se guardan en disco; en la base queda solo la ruta ("fotos/<archivo>"). */
export const DIR_FOTOS = path.resolve(process.env.DIR_FOTOS ?? 'data/fotos');

const TAMANIO_MAXIMO_MB = 5;
const EXTENSIONES: Readonly<Record<string, string>> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const subida = multer({
  storage: multer.diskStorage({
    destination: (_req, _archivo, cb) => {
      mkdirSync(DIR_FOTOS, { recursive: true });
      cb(null, DIR_FOTOS);
    },
    filename: (_req, archivo, cb) => cb(null, `${randomUUID()}${EXTENSIONES[archivo.mimetype]}`),
  }),
  limits: { fileSize: TAMANIO_MAXIMO_MB * 1024 * 1024, files: 1 },
  fileFilter: (_req, archivo, cb) => {
    if (EXTENSIONES[archivo.mimetype]) cb(null, true);
    else cb(new BadRequestError('La foto debe ser JPG, PNG o WebP'));
  },
}).single('foto');

/** Recibe un archivo en el campo "foto" y traduce los errores de multer a 400. */
export const subirFoto: RequestHandler = (req, res, next) => {
  subida(req, res, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      return next(
        new BadRequestError(
          error.code === 'LIMIT_FILE_SIZE' ? `La foto no puede pesar más de ${TAMANIO_MAXIMO_MB} MB` : error.message,
        ),
      );
    }
    next(error);
  });
};
