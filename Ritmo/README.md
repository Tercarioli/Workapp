# RITMO · Home & Park

Aplicación personal de entrenamiento, mobile-first, instalable como PWA. HTML, CSS y JavaScript nativos, sin backend ni dependencias externas.

## Vista local
Desde la carpeta `Ritmo`:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Abrir http://localhost:8765/ en el navegador. Para revisar una sesión de fuerza, elegí un lunes en el calendario o avanzá a la próxima sesión desde un día de descanso. No abrir el HTML directamente por `file://`: los módulos y el service worker requieren HTTP local o HTTPS.

## Publicación en Vercel (solo después de aprobar)
1. Asegurarse de estar en el clon real de https://github.com/Tercarioli/Workapp; confirmar con `git rev-parse --show-toplevel` y `git remote -v`. No inicializar ni agregar archivos desde una raíz inesperada.
2. Incorporar la carpeta `Ritmo` al repositorio, confirmar los cambios aprobados y subirlos a GitHub.
3. En Vercel, importar Workapp; seleccionar **Root Directory: Ritmo**, Framework Preset **Other**, sin comando de build, y output directory `.`.
4. Publicar, abrir la URL HTTPS y realizar la prueba PWA. Mantener una única URL de producción estable para preservar los datos; no registrar sesiones reales en una URL de preview.

## Instalar y usar desde el iPhone
- Abrir la URL HTTPS en Safari, pulsar Compartir → Agregar a inicio, y abrir RITMO desde su icono.
- Abrir una vez con conexión para que el service worker termine de guardar el shell. Si Safari ofrece la opción «Abrir como app web», activarla.
- Probar con modo avión: cerrar y volver a abrir desde el icono, navegar entre Rutina, Calendario y Progreso. Registrar una serie de prueba, reiniciar la app y comprobar que sigue guardada. Desmarcar la serie al finalizar.

## Datos personales y actualizaciones
- Se conserva la clave local de la versión inicial (`ritmo`). Se añade `schema: 1` sin cambiar ejercicios o registros. Las copias de la v1 se aceptan.
- No hay cuenta, sincronización ni servidor para los registros. Safari, las instalaciones independientes y diferentes dominios pueden tener espacios de almacenamiento separados. Usar Exportar copia y Restaurar copia al migrar. La aplicación nunca envía el historial a un servicio.
- La restauración valida todas las fechas, grupos, ejercicios, cantidades y marcas antes de escribir y pide confirmación. Guarda el valor anterior bajo `ritmo.previous` antes de reemplazarlo. Las copias inválidas o esquemas desconocidos no se sobrescriben automáticamente.
- Los datos locales pueden perderse si se borra el almacenamiento del navegador, el sistema lo elimina o se desinstala la app. Exportar periódicamente fuera del navegador.
- Cada cambio en los archivos del shell debe incrementar la versión de caché en `sw.js`. El nuevo service worker instala todos los assets antes de activar y evita cambiar la versión mientras una sesión anterior siga abierta. Cerrar todas las ventanas de la app y volver a abrir con conexión para activar una actualización pendiente; no borrar datos del sitio.
- Nunca cambiar el nombre de la clave de almacenamiento ni el identificador de la PWA sin una migración explícita y tests de compatibilidad. Versionar futuros cambios de modelo y conservar los registros históricos.

## Arquitectura
- `model.mjs`: rutinas originales, calendario, progresión, XP y validación de datos.
- `app.mjs`: navegación, vistas, interacciones y persistencia.
- `style.css`: sistema visual, diseño adaptable, áreas seguras y movimiento reducido.
- `sw.js`: shell versionado para uso offline.
- `app.webmanifest`, iconos PNG 180/192/512: metadatos de instalación.
- `vercel.json`: política de recarga del service worker y cabeceras.
- `tests/`: tests del modelo y del service worker.

## Pruebas automatizadas
Con Node.js 20 o superior:

```sh
node --test tests/*.test.mjs
```

## Pruebas pendientes en un dispositivo real
La inspección automática de código no sustituye Safari/iOS. Validar instalación desde Safari, lanzamiento independiente, modo avión, persistencia tras reiniciar iOS, exportación/restauración de archivos, actualización de una versión de caché y contraste/alcance táctil a 320–430 px antes de publicar.
