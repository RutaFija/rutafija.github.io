# Seguridad de Ruta Fija

Ningún sistema es imposible de atacar. Esta guía cierra las entradas más comunes. La parte **A** ya viene en el código (versión 2.10). La parte **B** son ajustes que solo puede hacer el dueño de las cuentas, ordenados por importancia.

---

## A. Lo que ya incluye el sistema

| Protección | Qué evita |
|---|---|
| Reglas de Firestore (versión 9) | Que alguien lea o cambie datos de otra empresa, se dé permisos o guarde datos enormes o inválidos. Se validan en los servidores de Google, no en el navegador. |
| Perfiles fijos y aprobación de usuarios | Que alguien entre solo con el código de empresa, o que un operador se dé permisos de panel. |
| Sesión única | Que una cuenta robada se use en dos lugares sin que el dueño lo note: al entrar el intruso, al dueño se le cierra la sesión. |
| Bitácora de cambios (Usuarios → Bitácora) | Que se hagan cambios sin rastro: queda quién aceptó, quitó o cambió usuarios, rutas, asignaciones y catálogos. Nadie la puede borrar ni editar. |
| Librerías servidas desde el propio sitio | Que un servidor externo comprometido inyecte código en el panel. |
| Política de seguridad de contenido (CSP) | Que se ejecute código cargado desde sitios ajenos (inyección de scripts). |
| Textos escapados | Que un nombre o nota con código malicioso se ejecute al mostrarse. |
| Bloqueo de marcos | Que alguien meta el panel dentro de otra página para engañar clics. |
| App sin depuración, sin respaldo y solo https | Que se lean los datos o la sesión de la app conectando el teléfono a una computadora, o que se intercepte el tráfico. |
| Huella SHA-256 del APK (en instalar.html) | Que circule un APK alterado sin que se pueda comprobar. |
| Links de seguimiento con vencimiento | Que un link compartido con un cliente quede abierto para siempre. |

---

## B. Ajustes que debes hacer tú

### 1. Verificación en dos pasos (lo más importante)
Si alguien obtiene la contraseña de estas cuentas, controla todo. Actívala en:
- **Google** de la cuenta dueña del proyecto de Firebase y de **alainlopezu@gmail.com** (Super administrador): myaccount.google.com → Seguridad → Verificación en dos pasos.
- **GitHub**: Settings → Password and authentication → Two-factor authentication.

Usa contraseñas largas y distintas para cada cuenta (un administrador de contraseñas ayuda).

### 2. Firebase Authentication
- **Dominios autorizados** (Authentication → Configuración): deja solo `rutafija.github.io`, `localhost` y los de Firebase (`…firebaseapp.com`, `…web.app`). **Borra `alainmlopezu.github.io`**, que ya no se usa.
- **Protección contra enumeración de correos** (Authentication → Configuración → Acciones del usuario): actívala si aparece. Evita que alguien averigüe qué correos tienen cuenta.
- **Política de contraseñas**: si tu consola muestra la opción, exige al menos 8 caracteres con letras y números.

### 3. Restringir la clave de Firebase (opcional, hazlo con calma)
La clave de `config.js` es pública por diseño, pero puedes limitar desde dónde se usa:
Google Cloud Console → APIs y servicios → Credenciales → la clave «Browser key».
- **Restricciones de aplicaciones → Sitios web**: `https://rutafija.github.io/*`, `https://localhost/*` (la app) y `https://TU-PROYECTO.firebaseapp.com/*`.
- **Restricciones de API**: Identity Toolkit API, Token Service API y Cloud Firestore API.

Prueba de inmediato el panel y la app. Si algo deja de funcionar, regresa a «Sin restricciones» y avísame.

### 4. GitHub
En el repositorio → **Settings**:
- **Collaborators**: solo tú (y quien realmente deba modificar el sistema).
- **Code security**: activa *Dependabot alerts*, *Secret scanning* y *Push protection*.
- **Actions → General → Actions permissions**: elige **«Allow GitHub Actions only»**. La compilación solo usa acciones oficiales de GitHub.
- **Actions → General → Workflow permissions**: «Read repository contents».
- **Branches → Add rule** para `main`: marca «Do not allow force pushes» y «Do not allow deletions».

### 5. Llave de firma de la app
Hoy la app se firma con `app/firma.keystore`, que está en el repositorio público. Alguien podría firmar un APK falso con esa llave y, si engaña a un operador para instalarlo, reemplazaría la app real.

La compilación ya acepta una **llave privada guardada como secreto**: Settings → Secrets and variables → Actions → New secret, con el nombre `KEYSTORE_B64`. Al cambiar de llave, todos los operadores deben **desinstalar y volver a instalar la app una sola vez**. Conviene hacerlo antes de publicar en Play Store. Pídemelo y genero la llave con los pasos exactos; después se borra `firma.keystore` del repositorio.

### 6. Operadores y teléfonos
- Instalar la app **solo** desde `https://rutafija.github.io/instalar.html`. Nunca un APK recibido por WhatsApp o correo.
- Mantener **Google Play Protect** activado y el teléfono con **bloqueo de pantalla**.
- Si un teléfono se pierde: en el panel, **Quitar** a ese operador y luego reactivarlo cuando tenga equipo nuevo. Con la sesión única, al entrar en el teléfono nuevo se cierra la del perdido.

### 7. Respaldos y vigilancia
- Cada semana, en **Reportes**, exporta el **CSV** del periodo y guárdalo fuera de GitHub.
- Revisa la **Bitácora de cambios** y la página de **Super administrador** de vez en cuando.
- Al pasar a Blaze: activa los respaldos programados de Firestore y las alertas de presupuesto (un aumento raro de consumo puede indicar abuso).
