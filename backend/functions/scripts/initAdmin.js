import { applicationDefault, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// Inicialización segura vía Application Default Credentials (gcloud auth application-default login
// o variable GOOGLE_APPLICATION_CREDENTIALS fuera de Git) o emuladores locales.
export function initAdminServices() {
  const usingEmulator = Boolean(
    process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST
  );

  const projectId = process.env.GCLOUD_PROJECT || 'anette-ma-petite';
  const appOptions = usingEmulator
    ? { projectId }
    : { credential: applicationDefault(), projectId };

  const app = initializeApp(appOptions);
  return {
    app,
    db: getFirestore(app),
    auth: getAuth(app),
    usingEmulator,
  };
}
