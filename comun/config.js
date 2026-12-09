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

  // Cada cuántos segundos la app manda la ubicación del chofer al panel.
  liveEverySeconds: 15
};
