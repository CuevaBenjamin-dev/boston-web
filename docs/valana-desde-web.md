# Formularios de Boston en Valana

`boston-api` conserva el envío original en D1. Desde la migración `0003_entregas_valana.sql`, cada formulario **nuevo** crea una entrega pendiente; los registros anteriores no se importan ni se borran. Tras guardar, el Worker intenta enviarlo a la API privada de Valana. Un Cron Trigger cada cinco minutos revisa hasta veinte entregas pendientes y solo llama a Valana cuando las hay. Los fallos se reintentan con espera creciente hasta una hora; el formulario original y su entrega pendiente permanecen en D1.

Desde la migración D1 `0004_datos_admision.sql`, la postulación envía también `nombres_estudiante`, `apellido_paterno_estudiante`, `apellido_materno_estudiante`, `institucion_procedencia` y `parentesco_apoderado`. Los registros anteriores llevan `null` en esos campos. `nombre_estudiante` sigue siendo el nombre completo; `telefono_apoderado` conserva su nombre de contrato aunque la ficha lo muestre como «Celular». El formulario de Contacto no cambia.

La llamada entre servidores usa `VALANA_INTEGRATION_TOKEN` (secret del Worker) y `BOSTON_WEB_TOKEN` (archivo privado de Valana), con el mismo valor. La URL pública del backend se configura como `VALANA_API_URL`. Nunca se envían el token de Turnstile ni el secreto al navegador. Valana deduplica mediante `(tipo, id de D1)`, guarda la solicitud web separada del chat de WhatsApp y utiliza el contador diario compartido para repartirla. No envía respuestas automáticas de WhatsApp por los formularios. D1 mantiene el envío original; el estado de atención y las notas se gestionan en Valana.

## Estado y verificación

La integración descrita arriba ya está vigente. La intervención local de optimización del 2026-12-14 no cambia su código, endpoints, payloads, autenticación, migraciones, triggers, reintentos, Cron ni registros. Para verificar una nueva publicación web, usa pruebas aisladas o mocks y compara el código de `api-worker/` con el commit base. No repitas los pasos históricos de activación ni envíes solicitudes de prueba a producción.

Las migraciones no importan formularios anteriores y no modifican las tablas originales de admisión/contacto. Una solicitud pendiente por falta de asesores se asigna cuando vuelve a haber uno elegible, según el horario y el contador compartido.

Si falla un formulario, revisa las variables públicas del build, los hostnames de Turnstile, CORS y los logs privados de la API sin exponer datos personales. La cola y el Cron se inspeccionan mediante pruebas aisladas y recuentos, sin alterar entregas existentes.
