import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIR_FOTOS } from '../middlewares/subirFoto.js';
import { inicioDeDemo } from '../utils/relojDeDemo.js';
import { AppDataSource, inicializarDB } from './connection.js';
import { cargarSeed, FOTOS_DEL_SEED } from './seed.js';

/** Las fotos de la demo están en el repo; el backend las sirve desde DIR_FOTOS. */
const DIR_FOTOS_DEMO = fileURLToPath(new URL('../../../demo/fotos', import.meta.url));

function copiarFotosDeDemo() {
  mkdirSync(DIR_FOTOS, { recursive: true });
  for (const archivo of Object.values(FOTOS_DEL_SEED)) {
    const origen = path.join(DIR_FOTOS_DEMO, archivo);
    if (existsSync(origen)) copyFileSync(origen, path.join(DIR_FOTOS, archivo));
    else console.warn(`Falta ${origen}: el incidente que la usa va a mostrar "Foto no disponible".`);
  }
}

// Uso: npm run seed. Borra todas las tablas de la base configurada y carga los datos de la demo.
const inicio = inicioDeDemo();
copiarFotosDeDemo();
await inicializarDB();
await cargarSeed(inicio);
await AppDataSource.destroy();
console.log(`Seed cargado en ${AppDataSource.options.database} (reloj de demo: ${inicio.toLocaleString('es-AR')})`);
