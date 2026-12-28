# Arquitectura de pruebas

React, TypeScript y esbuild generan HTML autónomo con fuentes Inter y Manrope,
fotos e iconos. El manifiesto y service worker en public habilitan la PWA
en la raíz de un origen seguro. Solo se guarda la interfaz pública en la caché.
Los perfiles y la sesión en curso usan localStorage por origen. Las descargas
incluyen el cliente portátil dentro de WebView2 en Windows y WebView en Android.
La APK local empaqueta sus activos, carece de permiso de Internet y expone dos
operaciones locales para guardar JSON e imprimir. No conectar contenido remoto
a ese puente. La edición web con cuentas funciona independientemente.

Se eligió Node 24, SQLite y sesiones propias para iniciar las pruebas sin
contratar Supabase ni crear proyectos externos. La base contiene perfiles
versionados, permisos, invitaciones de un uso, sesiones, planes y eventos.
No se utilizan Next.js ni Supabase en esta versión. Los planes se prueban
en la interfaz, el acceso a clientes y el rol administrativo se validan en
el servidor. La aplicación local es controlada por quien posee el equipo.

El servidor acepta por defecto solo conexiones de este equipo. Implementa
scrypt, cookie HttpOnly, claves de recuperación de un uso, TOTP opcional y
control de versiones optimista por perfil. No es una auditoría de seguridad.
No guardar información sensible en esta instalación de pruebas.

La compilación genera generated/native.html con un atributo data-native.
Este es el recurso que se incluye dentro de los dos clientes. El archivo
release/VYRON.html es la web portátil con las descargas integradas. Deben
reconstruirse los dos clientes antes de ejecutar scripts/pack.mjs.
Los avisos se sintetizan con Web Audio después de una acción del usuario.
No se importa audio ni material gráfico de la grabación de referencia.

## Versión 0.3
NATIVE_BUILD se sustituye durante la compilación. La rama nativa excluye
los enlaces de instalación y la pantalla de descargas. El proceso comprueba
que no se empaquetan. La PWA usa además display-mode, navigator.standalone
y el evento appinstalled. La web y el HTML portátil sí incluyen los enlaces.
El EXE escribe el HTML en la ruta habitual y conserva su directorio WebView2.
El marco se pinta mediante DwmSetWindowAttribute. En Windows 11 se solicitan
los colores de título, texto y borde. El modo de contraste alto tiene prioridad.
El identificador Android de pruebas es app.vyron.preview03. La clase de
entrada sigue siendo app.vyron.preview.MainActivity y tiene el nombre completo
en el manifiesto. La clave de pruebas no se distribuye con el proyecto.
Los nuevos gráficos se derivan de las sesiones. El planificador escribe en
schedule. No se ha modificado el formato de la copia de datos.
