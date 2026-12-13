import express from 'express';

import saludRoutes from './routes/saludRoutes.js';
import usuarioRoutes from './routes/usuarioRoutes.js';
import incidenteRoutes from './routes/incidenteRoutes.js';
import tipoIncidenteRoutes from './routes/tipoIncidenteRoutes.js';
import cuadrillaRoutes from './routes/cuadrillaRoutes.js';
import fotoRoutes from './routes/fotoRoutes.js';
import demoRoutes from './routes/demoRoutes.js';
import notificacionRoutes from './routes/notificacionRoutes.js';

import { DIR_FOTOS } from './middlewares/subirFoto.js';
import { notFoundHandler } from './middlewares/notFoundHandler.js';
import { errorLogger } from './middlewares/errorLogger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { verificarToken } from './middlewares/authHandler.js';
import { suscribir } from './services/publicadorDeEventos.js';
import { notificarInteresados } from './services/notificarInteresados.js';

// Observer: Notificaciones reacciona a los eventos del incidente sin que el incidente lo conozca.
suscribir(notificarInteresados);

const app = express();

app.use(express.json());

// (sin token)
app.use('/api/salud', saludRoutes);
app.use('/api/usuarios', usuarioRoutes);
// Las fotos se leen con <img src>, que no manda el token; subirlas sí lo pide.
app.use('/api/fotos', express.static(DIR_FOTOS, { index: false }));

// Protegidas (piden token)
app.use('/api/incidentes', verificarToken, incidenteRoutes);
app.use('/api/tipos-incidente', verificarToken, tipoIncidenteRoutes);
app.use('/api/cuadrillas', verificarToken, cuadrillaRoutes);
app.use('/api/fotos', verificarToken, fotoRoutes);
app.use('/api/demo', verificarToken, demoRoutes);
app.use('/api/notificaciones', verificarToken, notificacionRoutes);

app.use(notFoundHandler);
app.use(errorLogger);
app.use(errorHandler);

export default app;
