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
  await user.delete();
};
