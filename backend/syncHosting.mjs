import { cpSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

// Copia el build de frontend/dist dentro de backend/hosting_dist antes de desplegar Firebase Hosting
const src = resolve('..', 'frontend', 'dist');
const dest = resolve('hosting_dist');

rmSync(dest, { recursive: true, force: true });
cpSync(src, dest, { recursive: true });
