# Arquitectura vigente de Boston Web

```mermaid
flowchart LR
  F[Familias] --> W[Web Astro / Cloudflare Static Assets]
  W --> T[Turnstile]
  W --> A[Worker boston-api]
  A --> T
  A --> D[(D1 boston-web-db)]
  D --> Q[Entregas pendientes]
  Q --> C[Cron cada 5 minutos]
  C --> V[Valana: sistema externo]
  A --> V
```

La web envía JSON a `POST /api/postulaciones` y `POST /api/contactos`. `boston-api` valida origen, formato, campos y token Turnstile mediante Siteverify, incluidos `action` y `hostname`, antes de escribir con sentencias preparadas en D1. El secreto Turnstile nunca llega al navegador. Los formularios no dependen del CRM.

La migración `0003_entregas_valana.sql` agregó la cola de entregas; `0004_datos_admision.sql` extendió los datos de admisión. La API intenta entregar las solicitudes nuevas a Valana y un Cron cada cinco minutos reintenta las pendientes con espera creciente. El contrato y el código de esta integración no se modificaron en la optimización de 2026-12-14. Los datos originales, estados, notas, historial, entregas, triggers y migraciones históricas de D1 se conservan.

El CRM Boston no participa en este flujo. Su código local fue retirado; la infraestructura remota del CRM requiere una operación independiente aprobada tras revisar que no se comparte con otros servicios. Las tablas históricas del CRM permanecen en D1. `legacy-supabase/` conserva migraciones históricas y no forma parte de la compilación actual. Nexo mantiene sus páginas legales sin intervención; Valana es ajeno a este repositorio.
