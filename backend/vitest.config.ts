import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Los tests con base de datos usan un esquema aparte de PostgreSQL y lo recrean en cada test,
    // por eso los archivos corren de a uno.
    // Las fotos subidas en los tests van a una carpeta aparte, que se borra al terminar.
    env: { DB_SCHEMA: 'pruebas', DIR_FOTOS: 'data/fotos-pruebas' },
    fileParallelism: false,
  },
});
