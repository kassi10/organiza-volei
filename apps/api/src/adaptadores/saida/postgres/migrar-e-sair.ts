import { migrar } from './migrar.js';

// Roda antes de a API subir (ver o Dockerfile). Se uma migração falhar, a API não sobe.
const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error('Configuração inválida: DATABASE_URL ausente');
}
await migrar(url);
console.log('Migrações em dia');
