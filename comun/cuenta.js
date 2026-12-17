/* Eliminar la cuenta propia (app, panel y página web). Requisito de Google Play. */
window.eliminarCuenta = async function (auth, db, email, pass) {
  const cred = firebase.auth.EmailAuthProvider.credential(email, pass);
  let user = auth.currentUser;
  if (!user || (user.email || '').toLowerCase() !== email.toLowerCase()) {
    user = (await auth.signInWithEmailAndPassword(email, pass)).user;
  }
  await user.reauthenticateWithCredential(cred);
  const ref = db.doc('users/' + user.uid);
  const d = await ref.get();
  if (d.exists) {
    const x = d.data();
    const active = (x.status || (x.active === false ? 'removed' : 'active')) === 'active';
    if (x.role === 'admin' && active) {
      const s = await db.collection('users').where('accountId', '==', x.accountId).get();
      const otros = s.docs.filter(u => u.id !== user.uid && u.data().role === 'admin' && (u.data().status || 'active') === 'active');
      if (!otros.length) {
        throw { message: 'Eres el único administrador de tu empresa. Antes de eliminar tu cuenta, acepta o nombra a otro administrador en Usuarios.' };
      }
    }
    if (x.accountId && active) await db.doc(`accounts/${x.accountId}/live/${user.uid}`).delete().catch(() => {});
    await ref.delete();
  }
  await db.doc('sessions/' + user.uid).delete().catch(() => {});
  await user.delete();
};

/* Unirse a una empresa con su código (panel: role 'base'; app: role 'driver').
   Cuenta nueva: se crea con su contraseña y se confirma el correo con el enlace que manda Firebase.
   Correo que ya tiene cuenta (por ejemplo, alguien quitado de otra empresa): no se usa la contraseña escrita;
   se manda un enlace al correo, y desde ese enlace (confirmar.html) se completa la solicitud y se crea una contraseña nueva. */
window.siteUrl = function () {
  if (window.CONFIG && CONFIG.siteUrl) return CONFIG.siteUrl.replace(/\/?$/, '/');
  const h = location.hostname;
  if (location.protocol.startsWith('http') && h && h !== 'localhost' && h !== '127.0.0.1') return new URL('./', location.href).href;
  return 'https://rutafija.github.io/';
};
window.enviarEnlaceIngreso = async function (auth, o) {
  auth.languageCode = 'es';
  const q = new URLSearchParams({ e: o.email, c: o.code, n: o.name, r: o.role });
  await auth.sendSignInLinkToEmail(o.email, { url: siteUrl() + 'confirmar.html?' + q.toString(), handleCodeInApp: true });
};
window.solicitarIngreso = async function (auth, db, o) {
  let user;
  try { user = (await auth.createUserWithEmailAndPassword(o.email, o.pass)).user; }
  catch (e) {
    if (e.code !== 'auth/email-already-in-use') throw e;
    try { await enviarEnlaceIngreso(auth, o); }
    catch (e2) { throw { message: e2.code === 'auth/too-many-requests' ? 'Espera unos minutos y vuelve a intentar.' : 'No se pudo enviar el correo de confirmación. Intenta de nuevo en un momento.' }; }
    throw { enlace: true, message: `Este correo ya tiene una cuenta. Te enviamos un enlace a ${o.email}: ábrelo desde tu correo (revisa también Spam) para confirmar tu solicitud y crear tu contraseña. Después entra con tu correo y la contraseña nueva.` };
  }
  return crearSolicitud(auth, db, user, o, true);
};
/* Crea (o renueva) la solicitud de la persona ya autenticada. porEnlace: viene del enlace del correo (correo confirmado). */
window.crearSolicitud = async function (auth, db, user, o, nuevo) {
  const fail = async msg => { if (nuevo) await user.delete().catch(() => {}); else await auth.signOut().catch(() => {}); throw { message: msg }; };
  const inv = await db.doc('invites/' + o.code).get();
  if (!inv.exists) await fail('Ese código de empresa no existe. Pídelo de nuevo a un administrador.');
  const acc = inv.data().accountId, ref = db.doc('users/' + user.uid), cur = await ref.get();
  const ok = !!(o.porEnlace && user.emailVerified);
  if (cur.exists) {
    const x = cur.data(), st = x.status || (x.active === false ? 'removed' : 'active');
    const esPanel = x.role === 'admin' || x.role === 'base', quierePanel = o.role !== 'driver';
    if (x.accountId === acc && st === 'active' && esPanel === quierePanel) return user; // ya es miembro
    if (x.accountId === acc && st === 'pending') { // ya lo pidió: solo falta confirmar
      if (ok && !x.verified) await ref.update({ verified: true });
      else if (!x.verified && !user.emailVerified) await enviarConfirmacion(auth, user);
      return user;
    }
    if (esPanel !== quierePanel) await fail(quierePanel
      ? 'Este correo está registrado como operador y solo puede usarse como operador. Para el panel, usa otro correo.'
      : 'Este correo está registrado como usuario del panel. Para la app de operador, usa otro correo.');
    if (st === 'active' && x.role === 'admin') await fail('Esta cuenta es administrador activo de una empresa. Para cambiarla, otro administrador debe quitarla primero.');
    if (st === 'active') await fail(x.accountId === acc
      ? (quierePanel ? 'Esta cuenta ya es operador activo de la empresa. Pide a un administrador que le cambie el perfil en Usuarios.'
                     : 'Esta cuenta ya es usuario activo del panel. Pide a un administrador que le cambie el perfil en Usuarios.')
      : `Esta cuenta está activa en otra empresa (${x.accountName || 'otra empresa'}). Para unirte aquí, esa empresa primero debe quitarte.`);
    await ref.delete();
  }
  await ref.set({ accountId: acc, accountName: inv.data().accountName || '', role: o.role, status: 'pending', name: o.name, email: o.email, invite: o.code, createdAt: firebase.firestore.FieldValue.serverTimestamp(), ...(ok ? { verified: true } : {}) });
  if (!ok && !user.emailVerified) await enviarConfirmacion(auth, user);
  return user;
};

/* Verificación de correo: evita solicitudes con el correo mal escrito.
   Solo aplica a solicitudes nuevas; las cuentas ya aceptadas siguen funcionando igual. */
window.enviarConfirmacion = async function (auth, user) {
  try { auth.languageCode = 'es'; await (user || auth.currentUser).sendEmailVerification(); return true; } catch (e) { return false; }
};
/* Revisa sola, cada pocos segundos, si la persona ya abrió el enlace; avisa con onOk. Devuelve la función para detenerla. */
window.vigilarConfirmacion = function (auth, db, onOk) {
  let stop = false, h = null;
  const tick = async () => { if (stop) return; if (await correoConfirmado(auth, db)) { stop = true; onOk && onOk(); return; } h = setTimeout(tick, 6000); };
  tick();
  return () => { stop = true; clearTimeout(h); };
};
window.correoConfirmado = async function (auth, db) {
  const u = auth.currentUser; if (!u) return false;
  try { await u.reload(); } catch (e) {}
  if (!auth.currentUser.emailVerified) return false;
  try { await u.getIdToken(true); await db.doc('users/' + u.uid).update({ verified: true }); } catch (e) {}
  return true;
};

/* Una sola sesión por cuenta: el último dispositivo que inicia sesión gana.
   Las pestañas del mismo navegador comparten el mismo identificador de dispositivo. */
window.sesionUnica = function (db, uid, onKick) {
  let dev;
  try { dev = localStorage.getItem('rf_dev'); if (!dev) { dev = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('rf_dev', dev); } }
  catch (e) { dev = window.__rfdev || (window.__rfdev = Math.random().toString(36).slice(2) + Date.now().toString(36)); }
  const ref = db.doc('sessions/' + uid);
  let unsub = () => {}, stopped = false;
  ref.set({ sid: dev, at: firebase.firestore.FieldValue.serverTimestamp(), ua: (navigator.userAgent || '').slice(0, 140) })
    .then(() => {
      if (stopped) return;
      unsub = ref.onSnapshot(s => {
        if (s.metadata.hasPendingWrites) return;
        const d = s.data();
        if (d && d.sid && d.sid !== dev) { unsub(); onKick(d); }
      }, () => {});
    }).catch(() => {});
  return () => { stopped = true; unsub(); };
};
