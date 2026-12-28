# VYRON

VYRON es una aplicación para organizar rutinas de gimnasio, registrar cada serie y consultar el historial de entrenamientos.

## Qué hace

La versión 0.3 permite planificar la semana, anotar pesos y repeticiones y consultar gráficas de actividad. El [servidor publicado](server.mjs) implementa estas funciones:

- Guarda los datos de entrenamiento en SQLite y detecta conflictos cuando dos dispositivos editan la misma versión.
- Vincula perfiles de entrenador y cliente mediante invitaciones y permite asignar rutinas según los permisos de cada perfil.
- Gestiona el registro y la recuperación de cuentas, la verificación en dos pasos y el cierre remoto de sesiones.

## Capturas

| Inicio | Planificación semanal | Registro de series |
| :---: | :---: | :---: |
| ![Panel de inicio](docs/capturas/VYRON-03-Movil-Inicio.png) | ![Rutinas de la semana](docs/capturas/VYRON-04-Movil-Planificacion.png) | ![Series y repeticiones](docs/capturas/VYRON-05-Movil-Entrenamiento.png) |

Puedes ver la demostración en el [canal de VYRON](https://www.youtube.com/@VyronAPP-7).

## Instalación y uso

Con Node.js 24 y npm, abre una terminal y ejecuta estos comandos.

~~~bash
git clone https://github.com/vyronapp7-byte/vyron.git
cd vyron
npm ci
npm run build
npm start
~~~

Abre [http://localhost:4318](http://localhost:4318) y usa el perfil de ejemplo para explorar las rutinas. Deja la terminal abierta durante la sesión. Para detener el servidor, pulsa `Ctrl+C`.

Si cambias la interfaz, vuelve a ejecutar `npm run build` antes de iniciar el servidor. Consulta [DEPLOYMENT.md](DEPLOYMENT.md) para ajustar la configuración local.

## Estado del proyecto

Proyecto publicado en abierto para la comunidad. El desarrollo activo se ha detenido y el repositorio queda en modo mantenimiento pasivo: se aceptan forks, issues y pull requests, pero no hay calendario de novedades.

## Contribuir

La [guía de contribución](CONTRIBUTING.md) explica cómo comunicar un fallo, proponer una mejora o enviar un pull request.

## Licencia

VYRON se distribuye bajo la [licencia MIT](LICENSE).
