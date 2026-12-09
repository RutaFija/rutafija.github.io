# Ruta Fija: app para choferes y panel de control

Con este sistema asignas rutas fijas a tus choferes y sigues su avance. La app **nunca recalcula la ruta**: si el chofer se sale, recibe una alerta y tú la ves en el panel.

| Parte | Qué es | Dónde funciona |
|---|---|---|
| **App del chofer** | App Android nativa. Muestra la ruta con indicaciones por voz, avisa de desvíos y sigue el GPS aunque la pantalla esté apagada. | Teléfonos Android |
| **Panel de control** | Para crear rutas, asignarlas, ver a los choferes en vivo y consultar el historial y los reportes. Cada empresa tiene su propia cuenta. | Cualquier navegador |

Necesitas dos cuentas gratuitas: **Firebase** (de Google, guarda los datos) y **GitHub** (compila la app y publica el panel). No hay que instalar nada en tu computadora. La configuración inicial toma unos 30 minutos y se hace una sola vez.

---

## Paso 1. Crear el proyecto en Firebase

1. Entra a <https://console.firebase.google.com> con tu cuenta de Google y pulsa **Crear un proyecto**. Ponle nombre (por ejemplo `ruta-fija`). Google Analytics no hace falta.
2. En el menú izquierdo: **Compilación → Authentication → Comenzar**. En **Método de acceso** activa **Correo electrónico/contraseña** y guarda.
3. Menú izquierdo: **Compilación → Firestore Database → Crear base de datos**. Elige una ubicación (por ejemplo `nam5 (United States)`) y **Modo de producción**.
4. Dentro de Firestore, abre la pestaña **Reglas**. Borra lo que aparece, pega **todo** el contenido del archivo `firestore.rules` y pulsa **Publicar**.
5. Ve a ⚙️ **Configuración del proyecto** (junto a «Descripción general»). En **Tus apps** pulsa el icono **`</>`** (Web), ponle un nombre y registra la app. Aparecerá un bloque con `apiKey`, `authDomain`, `projectId`, etc. **Déjalo abierto**: lo usas en el paso 3.

## Paso 2. Subir el proyecto a GitHub

1. Crea una cuenta en <https://github.com> si no tienes.
2. Pulsa **+ → New repository**. Nómbralo `ruta-fija`, déjalo como **Public** y pulsa **Create repository**.
3. En la página del repositorio vacío, pulsa **uploading an existing file**. Arrastra **todo el contenido** de esta carpeta (las carpetas `app`, `comun` y `panel`, más `firestore.rules` y `LEEME.md`) y pulsa **Commit changes**.
4. **Importante:** la carpeta `.github` empieza con punto y a veces no se sube al arrastrar porque la computadora la oculta. Para crearla a mano:
   - Pulsa **Add file → Create new file**.
   - En el nombre escribe exactamente `.github/workflows/compilar.yml`.
   - Pega el contenido del archivo `compilar.yml` que viene en esta carpeta y pulsa **Commit changes**.

## Paso 3. Poner tus datos de Firebase

1. En GitHub abre `comun/config.js` y pulsa el lápiz ✏️ (Edit).
2. Sustituye los valores de `firebase: { ... }` por los del paso 1.5. Copia cada valor entre comillas.
3. Pulsa **Commit changes**.

## Paso 4. Encender la publicación y compilar

1. En el repositorio: **Settings → Pages**. En **Source** elige **GitHub Actions**.
2. Abre la pestaña **Actions**. Si pide permiso, pulsa **I understand… enable them**.
3. Elige **Compilar app y publicar panel → Run workflow → Run workflow**.
4. La compilación tarda **8 a 12 minutos**. Cuando termine aparece una palomita verde ✅. Si sale una ✗ roja, entra y copia el error para que te ayuden.
5. En **Settings → Pages** aparece la dirección de tu sitio, algo como `https://TU-USUARIO.github.io/ruta-fija/`.

Ese sitio contiene:
- **El panel:** `https://TU-USUARIO.github.io/ruta-fija/`
- **La página de instalación para choferes:** `https://TU-USUARIO.github.io/ruta-fija/instalar.html`

6. De vuelta en Firebase: **Authentication → Configuración → Dominios autorizados → Agregar dominio** y escribe `TU-USUARIO.github.io`.

Cada vez que cambies algo en el repositorio, la app y el panel se vuelven a compilar solos.

## Paso 5. Empezar a usarlo

**En el panel (computadora):**
1. Abre el panel y elige **Crear cuenta de empresa**.
2. **Rutas → Nueva ruta.** Toca el mapa para marcar el inicio, los puntos por donde debe pasar el chofer y el destino. Marca como **Parada** los puntos donde debe detenerse y pulsa **Guardar ruta**. También puedes importar una ruta en GPX o KML.
3. **Choferes.** Ahí está el **código de empresa** (6 letras) y la dirección para instalar la app. Pulsa **Copiar** y mándaselo al chofer por WhatsApp.
4. **Asignar.** Elige ruta, chofer y fecha. La ruta le aparece al chofer en su app al momento.
5. **En vivo:** ves a cada chofer en el mapa con su estado (en ruta, fuera de ruta, sin señal) y su avance. Las salidas de ruta aparecen como alertas.
6. **Historial:** filtra por fechas y chofer para ver la ruta planeada contra el recorrido real, los puntos donde se salió y el reporte. También puedes exportar a Excel (CSV).

**En el celular del chofer:**
1. Abre `…/instalar.html`, descarga e instala la app (las instrucciones vienen en esa página).
2. En la app toca **Soy nuevo** y regístrate con nombre, correo, contraseña y el código de empresa.
3. Permite la **ubicación** y las **notificaciones** cuando la app lo pida.
4. En **Mis rutas** toca **Iniciar ruta**. Mientras navega, la app avisa las vueltas por voz. Si el chofer se sale de la ruta, la pantalla se pone roja y una línea punteada le indica cómo volver. La app nunca le propone otro camino.
5. Puede apagar la pantalla o cambiar de app: verá una notificación fija «Ruta en curso» y la ubicación se sigue enviando.

---

## Costos

- **Firebase (plan gratuito Spark):** hasta 20,000 escrituras al día. Cada chofer usa unas 3,000 a 4,000 en una jornada de 8 horas, así que alcanza para unos **5 choferes diarios sin costo**. Con más choferes, activa el plan **Blaze** (pago por uso). Suele costar pocos dólares al mes por cada 10 choferes. Puedes ponerle un límite de presupuesto en Google Cloud.
- **GitHub:** gratis con repositorio público.
- **Mapas:** el mapa (OpenStreetMap) y el ajuste a calles (OSRM) son servidores públicos de prueba. Para uso diario con muchos choferes conviene una clave de un proveedor como MapTiler (tiene plan gratuito) y cambiar `tiles` en `comun/config.js`.

## Cosas que debes saber

- **Repositorio público:** cualquiera puede ver el código, pero **no tus datos**. Los datos de Firebase en `config.js` son públicos por diseño, y lo que protege la información son las reglas del paso 1.4.
- **Actualizaciones:** la app va firmada siempre con la misma llave (`app/firma.keystore`), así que el chofer actualiza reinstalando desde `instalar.html` sin perder su cuenta. No borres ese archivo: sin él, los choferes tendrían que desinstalar la app antes de instalar la nueva versión. Como el repositorio es público, esa llave está a la vista. Para una app interna instalada a mano es aceptable, pero si algún día la publicas en Play Store, crea una llave privada.
- **Play Protect:** Android puede advertir que la app no viene de la Play Store. Es normal en apps internas: el chofer elige «Instalar de todas formas». Publicarla en Play Store cuesta 25 USD una sola vez y permite instalar sin ese aviso.
- **Ahorro de batería:** algunas marcas (Xiaomi, Huawei, Oppo, Samsung) cierran apps en segundo plano. Si la ubicación deja de llegar con la pantalla apagada, en el teléfono ve a **Ajustes → Batería → Ruta Fija → Sin restricciones**.
- **Sin internet:** la app guarda las ubicaciones y el reporte y los envía cuando vuelve la conexión. El mapa necesita datos para mostrar las calles, pero la ruta y las alertas funcionan igual.

## Estructura

```
app/            App Android (Capacitor 7)
  www/index.html  Pantallas del chofer y navegación
  scripts/        Ajustes automáticos del proyecto Android
  firma.keystore  Llave de firma (no borrar)
panel/          Panel web e instalador para choferes
comun/          config.js (tus datos) y geo.js (cálculos de ruta)
firestore.rules Reglas de seguridad de la base de datos
.github/workflows/compilar.yml  Compilación automática
```
