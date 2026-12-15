# Recursos Cloudflare de Boston

| Recurso | Estado verificado el 2026-12-15 |
| --- | --- |
| Worker `boston-web` | Activo; despliegue `4b594f3e-395c-465b-a3c1-7cedd53880f6`, sin cambio en esta operación |
| Worker `boston-api` | Activo; despliegue `c4151264-f5ae-497d-87f1-d8727869384e`, Cron `*/5 * * * *`, sin cambio |
| D1 `boston-web-db` | Conservada con sus siete tablas de usuario y datos históricos |
| Turnstile `Boston Formularios` | Conservado; no se modificó su configuración |
| Worker `boston-crm` | Eliminado; su hostname devuelve 404 |
| Durable Object `REALTIME_HUB` | Namespace exclusivo eliminado al borrar el Worker |
| Access `Boston CRM` y política `Boston CRM Administradores` | Eliminadas después de cerrar el Worker |
| Proveedor `Boston CRM One-time PIN` | Conservado; FINANCIA sigue vinculada a él |

`wrangler.jsonc` publica Static Assets desde `./dist`. `api-worker/wrangler.jsonc` enlaza D1, define orígenes y hostnames permitidos, y conserva el Cron. Los secretos del Worker API permanecen fuera de Git. El build web usa `PUBLIC_API_URL` y `PUBLIC_TURNSTILE_SITE_KEY`. Esta retirada no cambió la web, la API, D1, Turnstile, Valana, FINANCIA ni Nexo.

## Retirada remota del CRM

La comprobación previa confirmó que solo `boston-crm` enlazaba `REALTIME_HUB` entre ocho Workers, que el namespace no listaba objetos persistidos y que el código del objeto solo manejaba WebSockets en memoria. El respaldo SQL integral privado de D1 se restauró correctamente en SQLite en memoria y permanece fuera del repositorio. La política Access era exclusiva; el proveedor One-time PIN era compartido con FINANCIA.

Se deshabilitaron el subdominio `workers.dev` y las URL de vista previa mientras Access seguía activo. Después se eliminó el Worker sin forzar referencias; Cloudflare retiró su namespace Durable Object en esa misma operación. Solo entonces se eliminaron la política y la aplicación Access del CRM. El hostname final responde 404. Los despliegues de web y API, D1, Cron, Access de FINANCIA y el proveedor compartido se revalidaron sin cambios. No se ejecutaron migraciones ni envíos de formularios.

El código del CRM permanece en el historial de Git. Una reconstrucción futura requiere desplegar de nuevo el Worker, crear un namespace Durable Object nuevo y configurar Access antes de habilitar una ruta. El namespace eliminado no se restaura mediante rollback.
