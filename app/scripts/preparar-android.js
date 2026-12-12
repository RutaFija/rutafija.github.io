// Ajusta el proyecto Android generado por Capacitor: permisos de ubicación en segundo plano,
// voz y textos de la notificación. Lo ejecuta la compilación automática; no hace falta tocarlo.
const fs = require('fs');
const path = require('path');
const base = path.join(__dirname, '..', 'android', 'app', 'src', 'main');

const manifestPath = path.join(base, 'AndroidManifest.xml');
let m = fs.readFileSync(manifestPath, 'utf8');
const perms = [
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.ACCESS_FINE_LOCATION',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_LOCATION',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.WAKE_LOCK',
  'android.permission.VIBRATE',
  'android.permission.INTERNET'
];
const add = perms.filter(p => !m.includes(`"${p}"`)).map(p => `    <uses-permission android:name="${p}" />`).join('\n');
const queries = m.includes('TTS_SERVICE') ? '' :
  '    <queries>\n        <intent>\n            <action android:name="android.intent.action.TTS_SERVICE" />\n        </intent>\n    </queries>\n';
m = m.replace('<application', `${add}\n${queries}    <application`);
// Seguridad: no permitir respaldos de los datos de la app (sesión) ni tráfico sin cifrar.
m = m.replace(/android:allowBackup="true"/, 'android:allowBackup="false"');
if (!m.includes('android:usesCleartextTraffic')) m = m.replace('<application', '<application android:usesCleartextTraffic="false"');
fs.writeFileSync(manifestPath, m);

const stringsPath = path.join(base, 'res', 'values', 'strings.xml');
let s = fs.readFileSync(stringsPath, 'utf8');
const extra = {
  capacitor_background_geolocation_notification_channel_name: 'Ruta en curso',
  capacitor_background_geolocation_notification_color: '#0a6b3c'
};
for (const [k, v] of Object.entries(extra)) {
  if (!s.includes(`name="${k}"`)) s = s.replace('</resources>', `    <string name="${k}">${v}</string>\n</resources>`);
}
fs.writeFileSync(stringsPath, s);
console.log('Proyecto Android preparado.');

// Ícono de la app y pantalla de arranque: copia app/icono/res sobre los recursos de Android.
function copiar(origen, destino) {
  for (const f of fs.readdirSync(origen, { withFileTypes: true })) {
    const o = path.join(origen, f.name), d = path.join(destino, f.name);
    if (f.isDirectory()) { fs.mkdirSync(d, { recursive: true }); copiar(o, d); }
    else fs.copyFileSync(o, d);
  }
}
const iconos = path.join(__dirname, '..', 'icono', 'res');
if (fs.existsSync(iconos)) { copiar(iconos, path.join(base, 'res')); console.log('Ícono y pantalla de arranque aplicados.'); }
