# VYRON

VYRON es una aplicación para organizar rutinas de gimnasio, registrar cada serie y consultar el historial de entrenamientos.

## Qué hace

La versión 0.3 permite planificar la semana, anotar pesos y repeticiones y consultar gráficas de actividad. La interfaz todavía no está incluida en esta rama. El [servidor publicado](server.mjs) implementa estas funciones:

- Guarda los datos de entrenamiento en SQLite y detecta conflictos cuando dos dispositivos editan la misma versión.
- Vincula perfiles de entrenador y cliente mediante invitaciones y permite asignar rutinas según los permisos de cada perfil.
- Gestiona el registro y la recuperación de cuentas, la verificación en dos pasos y el cierre remoto de sesiones.

## Capturas

Pendientes de publicación las vistas de inicio, planificación semanal y registro de series. Puedes ver la demostración en el [canal de VYRON](https://www.youtube.com/@VyronAPP-7).

<!-- Añadir aquí las capturas de escritorio y móvil cuando estén en screenshots/. -->

## Instalación y uso

**Pendiente de completar en esta rama.** Puedes instalar las dependencias con Node.js 24 y npm, pero la aplicación todavía no se puede ejecutar desde un clon limpio.

~~~bash
git clone https://github.com/vyronapp7-byte/vyron.git
cd vyron
npm ci
~~~

Faltan el código de la interfaz en `src/`, los recursos de `public/` y el script `scripts/build.mjs`. Sin la compilación, el servidor tampoco puede importar `generated/data.mjs`.

Cuando estén disponibles esos archivos, ejecuta `npm run build` y después `npm start`. Abre [localhost:4318](http://localhost:4318) y usa el perfil de ejemplo para explorar las rutinas. Consulta [DEPLOYMENT.md](DEPLOYMENT.md) para ver la configuración local.

## Estado del proyecto

Proyecto publicado en abierto para la comunidad. El desarrollo activo se ha detenido y el repositorio queda en modo mantenimiento pasivo: se aceptan forks, issues y pull requests, pero no hay calendario de novedades.

## Contribuir

La [guía de contribución](CONTRIBUTING.md) explica cómo comunicar un fallo, proponer una mejora o enviar un pull request.

## Licencia

VYRON se distribuye bajo la [licencia MIT](LICENSE).
