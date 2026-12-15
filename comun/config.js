/* ============================================================
   CONFIGURACIÓN — el único archivo que tienes que editar.
   Pega aquí los datos de tu proyecto de Firebase
   (Consola de Firebase > Configuración del proyecto > Tus apps > Configuración).
   ============================================================ */
window.CONFIG = {
  firebase: {
    apiKey: "AIzaSyBsYAFPI7De2uLJZtyfIW16Lz3A97tYVtA",
    authDomain: "mapa-rutas-establecidas.firebaseapp.com",
    projectId: "mapa-rutas-establecidas",
    storageBucket: "mapa-rutas-establecidas.firebasestorage.app",
    messagingSenderId: "927593895337",
    appId: "1:927593895337:web:1dbd7e2995575ee0ed60b8"
  },

  // Mapa base. Para uso diario con muchos choferes conviene un proveedor con clave
  // (por ejemplo MapTiler: 'https://api.maptiler.com/maps/streets-v2/256/{z}/{x}/{y}.png?key=TU_CLAVE').
  tiles: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  tilesAttribution: "© OpenStreetMap",

  // Servicio que ajusta el trazo a las calles en el panel (servidor público de prueba de OSRM).
  routing: "https://router.project-osrm.org/route/v1/driving/",

  // Datos para la política de privacidad (página privacidad.html). Escríbelos tal como quieres que aparezcan.
  legal: {
    responsable: "",        // Nombre de tu empresa o persona responsable de los datos
    contacto: "",           // Correo de contacto para temas de privacidad
    domicilio: ""           // Domicilio (opcional)
  },

  // Buscador de direcciones del panel (Nominatim de OpenStreetMap). País para priorizar resultados ("" = todos).
  geocoder: "https://nominatim.openstreetmap.org/search",
  geocoderCountry: "mx",

  // Aportación: datos que ven las empresas en la pestaña «Aportación» del panel.
  // Deja vacío ("") lo que no quieras mostrar.
  apoyo: {
    pestana: "Aportación",      // Nombre de la pestaña
    banco: "Azteca",                // Ej. "BBVA"
    beneficiario: "Edith Diaz Martinez",         // Nombre del titular de la cuenta
    clabe: "1270 1001 3836 0664 08",                // CLABE interbancaria (18 dígitos)
    cuenta: "3010 1383 6066 40",               // Número de cuenta (opcional)
    tarjeta: "4027 6600 5508 1717",              // Número de tarjeta para depósito en OXXO u otro (opcional)
    concepto: "Aportacion 'Empresa'",             // Ej. "Aportación Ruta Fija + nombre de tu empresa"
    montoSugerido: "$250.00 pesos",        // Ej. "$500 MXN"
    linkPago: "https://mpago.la/2vXL81u",             // Link de pago con tarjeta (Mercado Pago, Stripe, etc.)
    mensaje: ""               // Texto propio para la versión de prueba (opcional)
  },
sakbeKey: "DeoDSy8b-egJX-OSa2-9JA8-WPYvm8T7EOxQ",
  // Cada cuántos segundos la app manda la ubicación del chofer al panel.
  liveEverySeconds: 15
};
