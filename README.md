<div align="center">
  <img src="public/512.png" alt="Logotipo de VYRON" width="104">
  <h1>VYRON</h1>
  <p>Organiza tus entrenamientos. Registra cada serie. Visualiza tu progreso.</p>
  <p><strong>Portfolio · Prototipo funcional v0.3</strong></p>
  <p>React · TypeScript · Node.js · SQLite · PWA · Windows · Android</p>
</div>

## Sobre el proyecto

VYRON es un proyecto personal de desarrollo de aplicaciones multiplataforma creado con asistencia de IA. Nació para explorar cómo reunir en una sola interfaz la planificación de rutinas, el registro durante el entrenamiento y el seguimiento de la evolución en el gimnasio.

La versión 0.3 se conserva como demostración de diseño de producto, implementación y pruebas. Está destinada a ejecutarse localmente con datos de ejemplo. No es un servicio comercial en producción.

## Vista previa

![Panel de entrenamiento en ordenador](screenshots/VYRON-01-Ordenador.png)

*Vista del panel de escritorio con datos de ejemplo. Las capturas son de la versión de demostración.*

<table>
  <tr>
    <td align="center"><b>Inicio</b></td>
    <td align="center"><b>Planificación semanal</b></td>
    <td align="center"><b>Sesión de entrenamiento</b></td>
  </tr>
  <tr>
    <td><img src="screenshots/VYRON-03-Movil-Inicio.png" width="240" alt="Inicio de VYRON en móvil"></td>
    <td><img src="screenshots/VYRON-04-Movil-Planificacion.png" width="240" alt="Planificación semanal en móvil"></td>
    <td><img src="screenshots/VYRON-05-Movil-Entrenamiento.png" width="240" alt="Registro de series y descanso"></td>
  </tr>
</table>

![Distribución de series por grupo muscular y constancia](screenshots/VYRON-02-Estadisticas.png)

*Las dos tarjetas de estadísticas se han reunido en una imagen para mostrar sus funciones. Las vistas móviles proceden de la demostración del proyecto.*

Hay una demostración breve publicada en el [canal de VYRON](https://www.youtube.com/@VyronAPP-7).

## Funcionalidades

- Rutinas personalizadas, ejercicios y planificación de la semana.
- Registro de series, pesos y repeticiones, con referencia al entrenamiento anterior.
- Sesiones libres, temporizador de descanso y calculadora de discos.
- Historial de entrenamientos, gráficas de volumen, actividad diaria, distribución por grupo muscular y calendario de constancia.
- Interfaz adaptable a escritorio y móvil, modo oscuro y opciones de sonido y movimiento.
- Guardado local, importación y exportación de datos JSON.
- Prototipo web de cuentas, sincronización entre navegadores y vinculación de entrenador y cliente con permisos en el servidor.

## Tecnología y arquitectura

| Parte | Implementación |
| --- | --- |
| Interfaz | React, TypeScript, CSS, Lucide y esbuild |
| Almacenamiento local | localStorage y exportación JSON |
| Web con cuentas | Node.js 24 y SQLite |
| Aplicación web instalable | Web App Manifest y service worker |
| Windows | Go y WebView2 |
| Android | Java y WebView con ajuste de márgenes del sistema |

Se reutiliza la misma interfaz en los distintos clientes. Las compilaciones locales conservan su propio almacenamiento, mientras que la edición web de pruebas utiliza el servidor para la sincronización. Consulta [ARCHITECTURE.md](ARCHITECTURE.md) para más detalles.

## Cómo probarlo

**Requisitos:** Node.js 24 y npm.

Descomprime el repositorio o clónalo y abre una terminal en su carpeta.

```bash
npm ci
npm run build
npm start
```

Abre [http://localhost:4318](http://localhost:4318) en el navegador. El servidor escucha en el equipo local por defecto y no requiere ninguna cuenta externa, suscripción ni clave de API.

Existe además una variante sin servidor. Después de compilar, abre `generated/native.html` directamente en el navegador para probar la interfaz y el almacenamiento local. Los datos se guardan por separado en cada contexto de almacenamiento.

En Inicio aparece un perfil de ejemplo. Puedes explorar las gráficas y rutinas o elegir «Empezar con mi perfil» para iniciar un historial vacío.

> Los instaladores y las claves de firma no están incluidos en el repositorio. La interfaz web muestra opciones de descarga que solo funcionarán cuando se reconstruyan los paquetes correspondientes. Las instrucciones para reconstruirlos están en [DEPLOYMENT.md](DEPLOYMENT.md).

## Pruebas y estado

```bash
npm run check
npm run build
npm test
```

Las pruebas automatizadas cubren la calculadora de discos, el flujo de cuentas y permisos, la sincronización, recuperación y autenticación en dos pasos, así como comprobaciones locales de eventos de pago simulados. Las pruebas de navegador y los resultados de la beta anterior están documentados en [TESTING.md](TESTING.md).

**Alcance de la versión 0.3**

| Área | Estado |
| --- | --- |
| Rutinas, registro, historial y estadísticas | Prototipo funcional local |
| Web adaptable y almacenamiento local | Funcional en la beta |
| Cuentas, sincronización y entrenador | Implementados para pruebas locales |
| Clientes Windows y Android | Código y compilaciones de prueba; validación física incompleta |
| Pagos y suscripciones | Simulación; sin cobros reales |
| Publicación en tiendas, infraestructura y seguridad de producción | Pendiente |

Esta demo no debe utilizarse para almacenar información sensible ni exponerse como servicio público sin revisar seguridad, privacidad e infraestructura.

## Aprendizajes y posibles mejoras

El desarrollo ha servido para practicar una arquitectura compartida entre plataformas, persistencia de datos, interfaces responsivas, integración de gráficos, permisos entre perfiles y verificación de compilaciones. Una futura versión podría separar mejor la lógica de negocio de la interfaz y ampliar las pruebas en dispositivos físicos, la accesibilidad y la sincronización.

El proyecto está congelado en la versión 0.3 como muestra de portfolio. No hay un calendario de lanzamiento comprometido.

## Estructura

```text
src/            Interfaz, modelos de datos y componentes
public/         Iconos, manifiesto y recursos web
android/        Contenedor Android
desktop/        Contenedor Windows
scripts/        Compilación y empaquetado
tests/          Pruebas automatizadas
screenshots/    Capturas de la demostración
licenses/       Licencias de terceros y créditos de fotografías
```

## Licencias y créditos

Las licencias de dependencias y las fuentes de las fotografías de ejemplo se conservan en [licenses/](licenses/). El código propio se comparte como muestra de portfolio sin conceder una licencia de reutilización general. VYRON no está afiliado a otras aplicaciones de entrenamiento.
