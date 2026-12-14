# Recursos Cloudflare de Boston

| Recurso | Estado comprobado antes de esta intervención | Estado después de los cambios locales |
| --- | --- | --- |
| Worker `boston-web` | Web institucional publicada | Sin cambios remotos; build local actualizado |
| Worker `boston-api` | Formularios, Turnstile, D1 y entrega a Valana | Sin cambios |
| D1 `boston-web-db` | Solicitudes, entregas y tablas históricas | Sin cambios |
| Turnstile `Boston Formularios` | Protege ambos formularios | Sin cambios remotos; carga del script diferida en la web local |
| Worker `boston-crm` | Worker privado independiente | Código local eliminado; retirada remota pendiente de autorización |
| Access `Boston CRM` | Aplicación y política `Boston CRM Administradores` propias del CRM | Sin cambios remotos; retirada pendiente de autorización |
| Proveedor `Boston CRM One-time PIN` | Compartido con la aplicación FINANCIA, pese a su nombre | Conservar; no forma parte de la retirada del CRM |
| Durable Object `REALTIME_HUB` | Binding encontrado solo en `boston-crm` entre los 8 Workers de la cuenta | Sin cambios remotos; retirada pendiente de autorización |

`wrangler.jsonc` publica Static Assets desde `./dist`. `api-worker/wrangler.jsonc` enlaza `DB`, define orígenes y hostnames permitidos, y conserva el Cron `*/5 * * * *`. Requiere los secretos `TURNSTILE_SECRET_KEY` y `VALANA_INTEGRATION_TOKEN`. No copies secretos a Git, `PUBLIC_*` ni argumentos de terminal.

El build web necesita `PUBLIC_API_URL` y `PUBLIC_TURNSTILE_SITE_KEY`. La configuración actual de hostnames y orígenes está en el Wrangler de la API y en el widget Turnstile. Un dominio nuevo exige revisar ambos antes de publicar. No cambies la API ni la integración con Valana dentro de la retirada del CRM.

## Retirada remota pendiente del CRM

1. Revalidar en Cloudflare la lista de rutas, bindings, políticas Access y usuarios justo antes de actuar. En la lectura del 2026-12-14 se revisaron 8 Workers y 4 aplicaciones Access: `boston-api` solo enlaza D1 y conserva su Cron; `boston-web` no tiene binding al CRM; `REALTIME_HUB` solo apareció en `boston-crm`. La política `Boston CRM Administradores` pertenece a la aplicación CRM.
2. Verificar el respaldo privado de solicitudes, notas e historial y mantener D1 intacta.
3. Retirar o deshabilitar primero el Worker `boston-crm` y sus rutas públicas para evitar una ventana de exposición.
4. Retirar después la aplicación y política Access exclusivas. Eliminar bindings u objetos durables únicamente si la comprobación de exclusividad sigue vigente; conservar D1 y todas sus tablas. **No eliminar el proveedor `Boston CRM One-time PIN`: FINANCIA también lo usa.**
5. Validar que `boston-web`, `boston-api`, Turnstile, la cola, el Cron y Valana siguen funcionando. Guardar los identificadores y configuraciones necesarios para recuperación en un registro privado.

Este plan no se ha ejecutado en producción. Requiere autorización específica. Para recuperar el CRM, se puede restaurar su código desde Git y volver a publicar el Worker y su Access antes de exponer una ruta; D1 permanece disponible.
