# Ejecución y compilación local

Esta copia conserva el código de la beta 0.3. No contiene bases de datos, instaladores, claves ni configuración de servicios externos.

## Web

Usa Node.js 24. Desde la raíz:

```bash
npm ci
npm run check
npm run build
npm test
npm start
```

La web se abre en http://localhost:4318. La compilación genera `dist/index.html`, `dist/VYRON.html`, `generated/native.html` y `generated/data.mjs`, además de los activos PWA. La demo portátil puede probarse abriendo `generated/native.html`. No requiere servicios externos.

Los valores locales pueden configurarse con variables de entorno. Si quieres usar el ejemplo, copia `.env.example` a `.env` y ejecuta `node --env-file=.env server.mjs` después de compilar. No subas el archivo `.env` ni los archivos de SQLite a GitHub.

## Contenedores

Los scripts de esta versión se ejecutan con Bash. Windows requiere Go 1.24.5 y el recurso de icono de `desktop/`. Android requiere JRE 21, API 35, Build Tools 35.0.0, el compilador ECJ y una clave privada de pruebas fuera del repositorio. Consulta `scripts/windows.sh` y `scripts/android.sh` para los requisitos técnicos. Mantén las claves privadas fuera de cualquier carpeta pública.

Tras construir ambos clientes, `node scripts/pack.mjs` genera una variante portátil que integra los instaladores y un servidor empaquetado. Estos productos no se versionan. Las pruebas de `tests/portable.py` e `interaction.py` requieren esos binarios.

## Límites

El servidor es un entorno local de demostración. Las cuentas y planes son de prueba; no hay cobros reales. No se debe publicar el backend, conectar medios de pago ni guardar datos personales reales con esta configuración. Faltan una auditoría de seguridad y pruebas de producción. No hay una publicación en Google Play ni una tienda asociada al proyecto.
