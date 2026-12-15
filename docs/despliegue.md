# Despliegue y recuperación

El repositorio remoto configurado como `origin` es `CuevaBenjamin-dev/boston-web`. La publicación del sitio es manual desde `main`; no hay despliegue automático de GitHub comprobado. La versión web `8f3b01fe-e775-42bc-ba2b-4a8d4eecd42b` del commit `ec062b1` sirve CSS inline, tres fondos WebP ligeros de primaria y un cuarto programa como imagen diferida. El 404 heredado quedó corregido. La tercera publicación (`41236de`) mostró LCP frío inferior al de la producción inicial en siete rutas; las corridas posteriores variaron sustancialmente incluso en páginas sin cambios y se describen en el informe. `boston-api` no se ha tocado.

## Verificación previa

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm build
cd api-worker
npm ci
npm test
npm run build
cd ..
```

Comprueba localmente rutas españolas e inglesas, móvil y escritorio, menú, enlaces, formularios con mocks, metadatos, `robots.txt`, sitemap y ausencia de solicitudes al video retirado. La API y las migraciones no forman parte de este despliegue web.

## Procedimiento de publicación de `boston-web`

1. Revisar el diff y las métricas de `MEMORIA_PROYECTO.md`, resolver cualquier fallo y preparar un commit revisable.
2. Preparar `.env.production` privado con los valores vigentes de `PUBLIC_API_URL` y `PUBLIC_TURNSTILE_SITE_KEY`; comprobar que el hostname de publicación está permitido en API y Turnstile. No modificar secretos ni contratos.
3. Compilar con `corepack pnpm build` y publicar únicamente `boston-web` mediante `corepack pnpm exec wrangler deploy` en la cuenta correcta.
4. Verificar las páginas, CSS inline, recursos con hash, imágenes, sitemap, enlaces y formularios con un procedimiento aislado que no genere registros de producción. Inspeccionar errores sin exponer datos personales.
5. El CRM remoto exclusivo ya se retiró; ver el registro en [configuracion-cloudflare.md](configuracion-cloudflare.md). Conservar D1, sus migraciones y triggers, y el Cron de la API.

## Reversión

Antes de publicar, guarda el identificador del despliegue web actual. Si hay una regresión, restaura ese despliegue de `boston-web` en Cloudflare o recompila y publica el commit anterior con sus variables públicas vigentes. La reversión del sitio no debe tocar `boston-api`, D1 o Valana. Recuperar el CRM exigiría reconstruir el Worker y Access desde el historial de Git y la configuración privada antes de habilitar una ruta; su namespace Durable Object se eliminó definitivamente.
