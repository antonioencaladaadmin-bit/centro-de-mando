# Seguridad del Centro de Mando

Resumen de cómo está protegido el sistema (actualizado 2026-12-03).

## Capas
1. **Inicio de sesión (Supabase Auth):** correo/usuario + contraseña (mínimo 8). Solo el dueño crea accesos, desde una función del servidor.
2. **Permisos en el servidor (RLS):** cada lectura y escritura se revisa en la base de datos según el checklist de permisos del usuario. Aunque alguien manipule la app, el servidor no le entrega lo que no le corresponde.
3. **Archivos privados por carpeta:** `col/` contratos, `doc/` documentos, `ven/` facturas SRI, `inv/` inversión. Cada carpeta solo la ve quien tiene el permiso. Solo PDF, JPG, PNG y WEBP, máximo 20 MB. Las fotos de productos van en un almacén público aparte (`fotos`), solo imágenes, máximo 10 MB.
4. **Web pública:** solo puede leer el catálogo publicado, los datos de contacto y las reseñas publicadas, a través de funciones que devuelven únicamente esos campos.
5. **Reseñas:** límite por conexión (1 cada 10 min, 3 por día), filtro de groserías/enlaces y trampa contra robots.
6. **Auditoría:** cada cambio o borrado queda registrado (quién, cuándo, cómo estaba antes). Solo el dueño lo ve; nadie lo puede borrar desde la app. Se guarda 1 año.
7. **Navegador:** política de seguridad de contenido (CSP), protección contra incrustar la app en otras páginas, todo el contenido escapado contra inyección de código, sesiones que se cierran por inactividad (1 h colaboradores, 8 h dueño).
8. **Numeración y "registrado por"** los fija el servidor: no se pueden falsificar.

## Claves
- La clave `anon` que está en el código es **pública por diseño**; no da acceso a nada sin las reglas de arriba.
- La clave secreta (`service_role`) **nunca** está en el código: solo vive dentro de la función `accesos` en Supabase.
