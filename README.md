# Nexo Music

Reproductor web moderno con búsqueda de previews, biblioteca local, perfil local, descargas responsables y mixer de stems.

## Ejecutar

```bash
python -m http.server 8000
```

Visita `http://localhost:8000`.

## Funciones

- Buscador conectado a la API de búsqueda de iTunes para encontrar previews oficiales.
- Reproducción de archivos locales agregados desde el dispositivo.
- Biblioteca local temporal durante la sesión del navegador.
- Perfil local guardado con `localStorage`.
- Sección de descargas para archivos propios o con permiso.
- Mixer local para stems cargados desde el dispositivo.
- Menú responsive con versión móvil y escritorio.

## Límites responsables

No hay integración oficial entre esta app y YouTube, YouTube Music, yt-dlp o BandLab Splitter. No se incluye descargas no autorizadas, cuentas de terceros, claves privadas, scraping ni automatización de interfaces.

YouTube Music no ofrece a terceros una API pública dedicada para música completa o descarga. BandLab tampoco publica una API pública de Splitter. Por eso el Studio trabaja con stems exportados previamente por el usuario desde herramientas autorizadas.
