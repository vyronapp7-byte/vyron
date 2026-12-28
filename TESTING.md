# Verificación
Con las dependencias instaladas usar npm run check, npm run build y npm test.
Los tests de API usan bases en memoria. Para pruebas de interfaz se necesita
Playwright Python con Chromium. CHROMIUM permite indicar una ruta de ejecutable.
Ejecutar python tests/web.py y python tests/portable.py desde la raíz.
La segunda prueba necesita los archivos de scripts/pack.mjs en release y dist.

Pruebas realizadas en Chromium a 360, 390, 768, 1024 y 1440 px. Navegación sin
desbordamiento horizontal en las pantallas principales, alta de rutina, recarga
de sesión, cierre con 440 kg y consulta en historial. Probado registro web y
recarga con conexión deshabilitada. Comprobados los dos botones de descarga
desde el HTML y servidor empaquetado comparando los binarios byte a byte.
API probada con dos sesiones, conflicto, roles, vinculación, desvinculación,
asignación, recuperación, código 2FA, cierre remoto y eliminación de cuenta.
Se probaron la firma y repetición de eventos de prueba de un cliente desconocido.
No se verificó un ciclo real de Stripe. Se comprobó la firma de la APK y el
formato PE x64. No se ejecutaron los contenedores en Windows o Android ni se
validó Safari. El entorno de pruebas no ofrece garantías de producción.

## Regresión 0.2
python tests/interaction.py compara los bytes del HTML empaquetado con el
cliente que incluyen el EXE y la APK. Se verifica la ocultación de descargas
con 320, 360, 390, 1024 y 1366 píxeles. En Chromium se simulan las señales
de instalación de iOS y PWA. Se ejercitan periodos, detalle muscular, búsqueda,
sonidos, silencio y persistencia de las preferencias. Se conserva la prueba
de descarga de los dos instaladores desde la web y el HTML portátil.
python tests/sound.py observa el nivel de salida de los dos timbres para
inicio, serie, fin de descanso y guardado, con el volumen predeterminado.
El hardware de audio y la ejecución en segundo plano quedan pendientes de
prueba en equipos reales. Solo la interfaz web se ejecutó en Chromium.

## Regresión 0.3
Ejecuta python tests/dashboard.py tras reconstruir las distribuciones.
Comprueba la compilación nativa sin la marca data-native, los periodos del
gráfico muscular, el historial, el calendario, la planificación al recargar,
el cambio de tema, los controles de sesión y el estado vacío. Anchos de
320, 390, 1280, 2048 y 2560 píxeles en Chromium. npm test incluye las pruebas
de la calculadora de discos. tests/portable.py comprueba también el nombre
que propone el navegador para cada descarga.

## Ajuste de las barras de Android en 0.3
La revisión con código interno 4 mantiene el paquete, la firma y la etiqueta
de la 0.3 de código 3. En Android 11 o posterior, el contenedor descuenta los
márgenes de las barras, la cámara y el teclado antes de mostrar la interfaz.
Android 8 a 10 usa el ajuste clásico de la ventana. El cliente de Windows no
cambia. La web entrega el APK actualizado tanto desde el HTML portátil como
desde el servidor. Las copias del HTML ya descargadas conservan su propio APK.

Se verificaron la firma, los bytes descargados y las pruebas de interacción
y panel. Se simuló la aplicación de márgenes con el contenido del APK a 320,
360, 390, 412 y 850 px, en vertical y horizontal, con teclado abierto y cerrado.
Falta la prueba en dispositivo real. Instalar sobre la 0.3 anterior, comprobar
los datos conservados, pulsar el perfil y las pestañas con navegación por
gestos y por botones, girar la pantalla y abrir y cerrar el teclado en una serie.
Se ha probado la importación de una copia de ejemplo de 0.2 a 0.3 con 35
sesiones en dos contextos separados de Chromium. Las sesiones coincidieron
después de la importación. Se verificaron los bytes incluidos en ambos
clientes, el formato PE x64 y la firma de la APK. Falta abrir el EXE en
Windows 11, revisar los botones, el color activo e inactivo y los modos de
contraste, y probar la APK y el selector de archivos en un teléfono real.

## Comprobación de la copia de portfolio

La copia limpia de la versión 0.3 se verificó con `npm run check`, `npm run build` y `npm test` (3 pruebas superadas, 0 fallos). No se repitieron las pruebas físicas de Windows y Android.
