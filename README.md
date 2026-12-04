# Centro de Mando

Sistema administrativo del negocio: colaboradores, inventario, ventas, archivo, caja y balance.
Es una **aplicación web instalable (PWA)**: funciona en Windows, Android y en cualquier navegador.

## Cómo funciona

- **Datos, usuarios y archivos:** Supabase (proyecto *Sistema de Mando*).
- **Permisos reales:** el servidor (reglas RLS) decide qué puede ver y cambiar cada persona, según el checklist de permisos que el dueño marca en *Colaboradores*.
- **Primer uso:** la app pide crear la **cuenta del dueño**. Después, solo el dueño crea los accesos de los demás.

## Página web (catálogo)

- Ahora vive en su propio repositorio: https://github.com/antonioencaladaadmin-bit/airsoft-ec (página: https://antonioencaladaadmin-bit.github.io/airsoft-ec/).
- Muestra solo los productos marcados **"Mostrar en la web"**, con fotos, precio, descripción y **Disponible/Agotado** (nunca la cantidad ni el costo).
- Reseñas: se publican solas; las que tienen groserías o enlaces quedan en revisión. Se manejan en la sección **Página web** del sistema.
- Logo y archivos de marca: carpeta `marca/`.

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
