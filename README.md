# Boston Web

Sitio institucional bilingüe de Boston Bilingual School, generado con Astro. Los formularios de admisión y contacto usan Turnstile y envían sus datos a `boston-api`, que conserva los registros en D1 y entrega las solicitudes nuevas a Valana mediante la integración vigente. Valana y Nexo son sistemas independientes.

## Estructura

| Ruta | Función |
| --- | --- |
| `src/` y `public/` | Sitio estático, contenido y recursos |
| `api-worker/` | API, migraciones históricas D1, cola y Cron |
| `legacy-supabase/` | Migraciones históricas para referencia y recuperación; no se despliegan |
| `docs/` | Arquitectura, configuración, despliegue e integración |
| `MEMORIA_PROYECTO.md` | Decisiones, historial, restricciones y estado de despliegue |

El código del CRM Boston fue retirado del árbol local. Su Worker y la aplicación Access siguen activos en Cloudflare hasta que se autorice su retirada específica. D1 y sus tablas históricas se conservan. El proveedor One-time PIN es compartido con FINANCIA y debe mantenerse.

## Desarrollo y comprobación

Se requiere Node 22.23.4 o posterior. La web usa pnpm; `api-worker/` usa npm y su propio lockfile.

```powershell
corepack pnpm install --frozen-lockfile
corepack pnpm exec astro dev --background
corepack pnpm exec astro dev status
corepack pnpm exec astro dev logs
corepack pnpm exec astro dev stop
corepack pnpm build
cd api-worker
npm ci
npm test
npm run build
```

Los formularios necesitan `PUBLIC_API_URL` y `PUBLIC_TURNSTILE_SITE_KEY` en un entorno local o en `.env.production` para el build. No se deben probar con datos ficticios contra producción. Usa mocks o un entorno aislado. Las claves secretas pertenecen solo al Worker API.

Las fotografías de `src/assets` se optimizan durante el build con Astro; la imagen pública de noticias conserva su URL histórica como respaldo. Los estilos se incluyen en el HTML para evitar el retraso de LCP frío observado con hojas externas. Los recursos con hash de `/_astro/` (imágenes, fuentes y JavaScript) se cachean según `public/_headers`. Montserrat e Inter son las dos familias locales.

- [Arquitectura](docs/arquitectura.md)
- [Configuración de Cloudflare](docs/configuracion-cloudflare.md)
- [Despliegue y recuperación](docs/despliegue.md)
- [Integración con Valana](docs/valana-desde-web.md)
- [Memoria del proyecto](MEMORIA_PROYECTO.md)
