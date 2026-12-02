import { rmSync } from 'node:fs';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../../src/app.js';
import { DIR_FOTOS } from '../../src/middlewares/subirFoto.js';
import {
  autorizacion,
  conectarBaseDePruebas,
  desconectarBaseDePruebas,
  type EscenarioGuardado,
  reiniciarBase,
} from '../db/baseDePruebas.js';

// Cabecera mínima de un PNG: alcanza para probar la subida sin guardar imágenes en el repo.
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex');

let escenario: EscenarioGuardado;

describe('API de fotos', () => {
  beforeAll(async () => {
    await conectarBaseDePruebas();
    escenario = await reiniciarBase();
  });

  afterAll(async () => {
    await desconectarBaseDePruebas();
    rmSync(DIR_FOTOS, { recursive: true, force: true });
  });

  it('POST /api/fotos guarda la imagen y GET /api/fotos/<archivo> la devuelve', async () => {
    const subida = await request(app)
      .post('/api/fotos')
      .set('Authorization', autorizacion(escenario.ana.usuario))
      .attach('foto', PNG, { filename: 'bache.png', contentType: 'image/png' });

    expect(subida.status).toBe(201);
    expect(subida.body.rutaFoto).toMatch(/^fotos\/[\w-]+\.png$/);

    const descarga = await request(app).get(`/api/${subida.body.rutaFoto}`);
    expect(descarga.status).toBe(200);
    expect(descarga.headers['content-type']).toBe('image/png');
  });

  it('rechaza un archivo que no es imagen (400) y la subida sin token (401)', async () => {
    const texto = await request(app)
      .post('/api/fotos')
      .set('Authorization', autorizacion(escenario.ana.usuario))
      .attach('foto', Buffer.from('hola'), { filename: 'nota.txt', contentType: 'text/plain' });
    const sinToken = await request(app).post('/api/fotos').attach('foto', PNG, { filename: 'bache.png', contentType: 'image/png' });

    expect(texto.status).toBe(400);
    expect(texto.body.message).toBe('La foto debe ser JPG, PNG o WebP');
    expect(sinToken.status).toBe(401);
  });
});
