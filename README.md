# Centro de Mando

Sistema administrativo del negocio: colaboradores, inventario, ventas, archivo, caja y balance.
Es una **aplicación web instalable (PWA)**: funciona en Windows, Android y en cualquier navegador.

## Estado actual: versión de prueba

- Sin servidor todavía: los datos se guardan **solo en el dispositivo** (modo local). No usar con datos reales.
- Siguiente etapa: conectar **Supabase** (base de datos, archivos, usuarios y permisos reales).

## Instalarla

- **PC (Chrome o Edge):** abrir la dirección de la app → ícono de instalar en la barra de direcciones.
- **Android (Chrome):** abrir la dirección → menú ⋮ → *Instalar aplicación* / *Agregar a la pantalla principal*.

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html` | Toda la app |
| `manifest.webmanifest` | Nombre, ícono y colores para instalarla |
| `sw.js` | Permite abrirla sin internet con la última copia |
| `icons/` | Íconos de la app |
