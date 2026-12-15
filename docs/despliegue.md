# Despliegue y recuperación

El repositorio remoto configurado como `origin` es `CuevaBenjamin-dev/boston-web`. La publicación del sitio es manual desde `main`; no hay despliegue automático de GitHub comprobado. La versión web `1ddebcc1-213a-49c9-848c-eab51eba93f2` del commit `41236de` sirve CSS inline y tres fondos WebP de primaria, con LCP frío inferior al de la producción inicial en las siete rutas medidas. Se detectó un cuarto fondo heredado con 404; la corrección está validada localmente y pendiente de publicación. `boston-api` no se ha tocado.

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

## Publicación autorizada de `boston-web`

1. Revisar el diff y las métricas de `MEMORIA_PROYECTO.md`, resolver cualquier fallo y preparar un commit revisable.
2. Preparar `.env.production` privado con los valores vigentes de `PUBLIC_API_URL` y `PUBLIC_TURNSTILE_SITE_KEY`; comprobar que el hostname de publicación está permitido en API y Turnstile. No modificar secretos ni contratos.
3. Compilar con `corepack pnpm build` y publicar únicamente `boston-web` mediante `corepack pnpm exec wrangler deploy` en la cuenta correcta.
4. Verificar las páginas, CSS inline, recursos con hash, imágenes, sitemap, enlaces y formularios con un procedimiento aislado que no genere registros de producción. Inspeccionar errores sin exponer datos personales.
5. La retirada remota del CRM es otra operación, con autorización específica y orden en [configuracion-cloudflare.md](configuracion-cloudflare.md). No eliminar D1, migraciones, triggers ni Cron.

## Reversión

Antes de publicar, guarda el identificador del despliegue web actual. Si hay una regresión, restaura ese despliegue de `boston-web` en Cloudflare o recompila y publica el commit anterior con sus variables públicas vigentes. La reversión del sitio no debe tocar `boston-api`, D1 o Valana. Si se retirase el CRM en una operación posterior, restaura su Worker y Access desde Git y la configuración privada antes de volver a habilitar rutas.
