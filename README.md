# Nexo Music

Una primera versión web, responsive y en español de un reproductor musical con búsqueda de previews online y un mixer local de stems.

## Ejecutar

Abre `index.html` en un navegador moderno o sirve esta carpeta con un servidor estático, por ejemplo:

```bash
python -m http.server 8000
```

Luego visita `http://localhost:8000`.

## Funciones

- Buscar canciones y reproducir los previews disponibles mediante la API pública de búsqueda de iTunes (normalmente hasta 30 segundos).
- Reproducir archivos de audio locales desde la biblioteca del navegador.
- Cargar varios stems/archivos locales en el mixer, reproducirlos a la vez y controlar volumen y mute por pista.
- Diseño adaptable a móvil y escritorio.

La búsqueda online requiere conexión a internet. Los archivos seleccionados se reproducen localmente en el navegador; no se suben a un servidor.

## BandLab Splitter

BandLab Splitter está disponible en las experiencias oficiales web/móvil, pero no encontramos una API pública oficialmente documentada para integrarla en esta aplicación. Por eso Nexo no inventa endpoints, no automatiza la interfaz de BandLab y no presenta una separación simulada como real. Separa tus canciones usando la interfaz oficial de BandLab, descarga los stems y cárgalos aquí para mezclarlos.

## Límites de esta versión

Es un prototipo estático: no incluye cuentas, almacenamiento en la nube, reproducción completa de un catálogo con licencia, ni separación automática de stems. La biblioteca y el mixer son temporales y viven en la sesión actual del navegador.
