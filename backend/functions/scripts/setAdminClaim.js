import { initAdminServices } from './initAdmin.js';

// Uso:
//   npm run set-admin -- tu-email@dominio.com
//   npm run set-admin -- tu-email@dominio.com --revoke
async function run() {
  const email = process.argv[2]?.trim();
  const revoke = process.argv.includes('--revoke');

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Indicá un correo válido. Ejemplo: npm run set-admin -- admin@tu-dominio.com');
  }

  const { auth, usingEmulator } = initAdminServices();
  const user = await auth.getUserByEmail(email);

  const nextClaims = { ...(user.customClaims || {}), admin: !revoke };
  await auth.setCustomUserClaims(user.uid, nextClaims);

  console.log(
    `[${usingEmulator ? 'EMULADOR' : 'PRODUCCIÓN'}] Custom claim actualizado para ${email} (uid: ${user.uid}): admin=${!revoke}`
  );
  console.log('Importante: cerrá sesión y volvé a iniciar sesión en /admin para refrescar el token.');
}

run().catch((err) => {
  console.error('Error actualizando Custom Claim de administrador:', err.message);
  process.exit(1);
});
