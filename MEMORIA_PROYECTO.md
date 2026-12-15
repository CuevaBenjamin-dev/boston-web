# Memoria permanente — Boston Web

> Documento vivo, versionado junto con el código. Última actualización: 2026-12-15.
> Estado actual: sitio optimizado publicado desde `ec062b1`. El CRM Boston local y sus recursos remotos exclusivos ya se retiraron; D1 y el proveedor One-time PIN compartido con FINANCIA permanecen.

## 1. Propósito y alcance

Web institucional bilingüe de Boston Bilingual School: información, admisiones y contacto. Valana es un sistema independiente que recibe formularios. Nexo es un proyecto independiente cuyas páginas legales públicas deben conservarse por ahora.

## 2. Arquitectura de referencia

Astro estático en `boston-web` (Cloudflare Worker y Static Assets), `boston-api` (Worker), Turnstile, D1 `boston-web-db` y entrega directa a Valana con cola y Cron cada cinco minutos. El CRM Boston ya no tiene Worker, Durable Object ni aplicación Access remotos. El backend externo de Valana se encuentra en infraestructura Hostinger, fuera de alcance.

```mermaid
flowchart LR
  F[Familias] --> W[Web Astro / Cloudflare]
  W --> A[Worker API]
  T[Turnstile] --> A
  A --> D[(D1: solicitudes y cola)]
  D -. pendientes .-> A
  A --> V[Valana externa]
```

La arquitectura local actual conserva las conexiones de web, API, D1 y Valana. El CRM no forma parte del build. Nexo mantiene páginas legales públicas independientes.

## 3. Decisiones y restricciones vigentes

| Fecha | Decisión | Motivo | Estado |
|---|---|---|---|
| 2026-12-14 y 15 | Retirar el código y los recursos remotos exclusivos del CRM Boston | Evitar duplicación de sistemas | Completado; D1 y proveedor One-time PIN compartido conservados |
| 2026-12-14 | Preservar D1, todas las solicitudes y su histórico | No perder información ni alterar admisiones | Obligatorio |
| 2026-12-14 | No intervenir Valana, su VPS, contrato, token, cola ni comportamiento de entrega | Mantener la operación vigente | Obligatorio |
| 2026-12-14 | Optimizar noticias y héroes durante el build; retirar imágenes de `src/assets` sin uso | Reducir transferencia y mantenimiento | Implementado y compilado localmente |
| 2026-12-14 | Probar CSS externo compartido y cacheable | Evitar CSS repetido en cada HTML | Publicado inicialmente; revertido a inline al confirmar regresión de LCP frío |
| 2026-12-14 | Conservar Montserrat e Inter y retirar Poppins | Reducir fuentes sin perder jerarquía | Implementado y revisado visualmente en móvil y escritorio |
| 2026-12-14 | Retirar transición global y ClientRouter de admisiones; diferir Turnstile | Navegación directa y menos trabajo inicial | Implementado; formularios validados localmente con mock |
| 2026-12-14 | Eliminar código heredado sin uso comprobado | Simplificar repositorio | Implementado parcialmente; migraciones Supabase y rutas públicas históricas conservadas por seguridad |
| 2026-12-14 | Preservar Nexo y sus rutas legales | Revisión independiente posterior | Pendiente |
| 2026-12-14 | Actualizar documentación y mantener esta memoria | Continuidad técnica | Aprobado |

No eliminar ni modificar registros reales o históricos de producción. No reenviar solicitudes. No cambiar estados ni asignaciones. No registrar secretos, datos personales, payloads reales o exportaciones de D1 en esta memoria ni en Git.

## 4. Línea base reportada (no medición nueva)

Auditoría del 2026-12-14: 42 rutas generadas; 28/28 pruebas API y 13/13 CRM. Móvil simulado 390×844, Slow 4G, CPU 4× más lenta, caché fría: LCP inicio ES 1,493 s; admisiones 1,239 s; primaria 1,328 s; secundaria 1,366 s; contacto 2,350 s; noticias 1,163 s; inicio EN 1,373 s. No equivale a datos reales p75 ni demuestra INP. Noticias: ~700 KiB de imágenes, JPEG principal ~687 KiB. CSS inline ~50–63 KiB sin comprimir; fuentes admisiones ~100 KiB. Imágenes de héroe escritorio ~280–370 KiB combinadas. Repetir mediciones comparables antes y después.

Videos localizados en la línea base: `public/videos/recorrido_bbs.mp4` (9,54 MiB) y `src/assets/images/propuesta_academica/infraestructura_y_vida_bbs/tour_virtual/recorrido_bbs.mp4` (~35 MiB). En ese momento faltaba inspeccionarlos y no se observó descarga inicial. La investigación y retirada local constan en la sección 8.

## 5. Registro de intervenciones

Añadir una entrada por intervención, también si se revierte o falla. No sobrescribir el historial. Referenciar commits reales cuando estén disponibles; no inventar SHA, métricas ni estados de despliegue.

### 2026-12-14 — Decisiones iniciales

- Autoridad: aprobaciones del propietario durante la revisión del proyecto.
- Motivo: consolidar arquitectura, retirar CRM redundante, mejorar rendimiento y mantener intacta la entrega a Valana.
- Cambios técnicos ejecutados: ninguno consignado en esta entrada.
- Evidencia: auditoría de Codex y documentos técnicos del proyecto, más inventario de rutas de los videos en GitHub.
- Pendientes: comprobar estado local y remoto, línea base, respaldos privados, dependencias CRM, optimizaciones y documentación.

### Plantilla para nuevas entradas

- Fecha/hora y responsable:
- Objetivo y contexto:
- Decisión y motivo:
- Archivos/rutas/recursos afectados:
- Cambios exactos (incluidos eliminados):
- Dependencias y efectos esperados:
- Comandos y pruebas (sin secretos):
- Métricas antes/después y condiciones:
- Estado: propuesto / implementado localmente / validado / desplegado / revertido / bloqueado:
- Commit o versión, si existe:
- Riesgos, limitaciones y pendientes:
- Procedimiento de reversión:

## 6. Reglas de mantenimiento

Leer este documento y `AGENTS.md` antes de intervenir. Contrastar siempre con el código y configuración vigente. Actualizar la arquitectura, inventario, decisiones, resultados y pendientes tras cada tarea material; mantener un historial cronológico. Mantener el documento sincronizado con README y guías de despliegue. La memoria documenta el desarrollo, no sustituye Git, pruebas ni respaldos. Evitar detalles de infraestructura sensibles y toda información personal.

## 7. Inventario tecnológico comprobado el 2026-12-14

| Componente | Tecnología y responsabilidad | Gestor / verificación |
| --- | --- | --- |
| Web | Astro 7.5.1 estático, `@astrojs/sitemap` 3.7.8, CSS inline, fuentes locales Montserrat e Inter, imágenes procesadas por Astro | pnpm 10.34.5; `corepack pnpm build` |
| API | Cloudflare Worker `boston-api`, D1, Turnstile Siteverify, entrega a Valana, Cron `*/5 * * * *` | npm y `api-worker/package-lock.json`; `npm test`, `npm run build` desde `api-worker/` |
| Infraestructura | Worker `boston-web` con Static Assets; Worker `boston-api`; D1 `boston-web-db`; Turnstile | Wrangler; configuración en los dos `wrangler.jsonc` vigentes |
| Valana | API externa en infraestructura independiente, destino de solicitudes nuevas | Fuera de este repositorio y de esta intervención |
| CRM histórico | Código local y recursos remotos exclusivos retirados el 2026-12-15; tablas históricas en D1 conservadas | Sin servicio activo; reconstrucción solo desde historial Git y configuración privada |
| Nexo | Páginas legales aún accesibles | Revisión independiente pendiente |

Instalación: `corepack pnpm install --frozen-lockfile` en raíz y `npm ci` en `api-worker/`. Desarrollo: `corepack pnpm exec astro dev --background`, seguido de `astro dev status`, `astro dev logs` y `astro dev stop` mediante `corepack pnpm exec`. Despliegue web manual: build con variables públicas privadas y `corepack pnpm exec wrangler deploy --name boston-web`, con autorización del propietario. No ejecutar migraciones ni desplegar API como parte de esta optimización. `public/_headers` fija caché de un año e `immutable` para `/_astro/*`, cuyos nombres llevan hash. El WebP nuevo del despliegue vigente respondió HTTP 200 con ese encabezado; el CSS es inline. El acceso al respaldo de D1 de esta intervención se mantiene fuera del repositorio.

## 8. Registro de intervención: optimización local del 2026-12-14

- Responsable: Codex. Base Git: `0d263cf0ae1df560f32259eee4bdac968b7a3d58`. Rama: `codex/optimizacion-boston`. Estado: implementado y validado localmente; sin commit y sin despliegue remoto.
- Objetivo: retirar el CRM local redundante, reducir transferencia y repetición de recursos, simplificar la navegación y mantener intacta la integración con Valana.
- Alternativas evaluadas: CSS externo se probó inicialmente por compartir estilos entre rutas, pero se volvió a inline tras medir la regresión de LCP frío. Conservar ClientRouter o navegación normal; se adoptó navegación normal al no ser necesario para los formularios. Conservar Poppins o usar Inter para los acentos; se adoptó Inter. Mantener URLs públicas históricas de imágenes o borrarlas; se conservaron para no romper enlaces externos no verificables.
- Código y configuración retirados: `crm/` completo, `docs/crm.md`, dos formularios React desconectados, seis demos `src/reference/`, `src/utils/langDetector.ts`, cinco componentes Astro sin imports, dos endpoints MySQL de `legacy-backend/`, lockfile npm de raíz y los dos videos sin referencias. Se retiraron 20 imágenes de `src/assets` sin referencias directas ni dinámicas. Las migraciones de `legacy-supabase/` se conservaron para recuperación histórica; la carpeta no participa en el build. `borrador.txt` y `prompt.txt` se respetaron.
- Dependencias retiradas: `@astrojs/react`, `react`, `react-dom` y Poppins como familia de fuentes. Actualizaciones acotadas: Astro 7.3.8 → 7.5.1 y sitemap 3.7.4 → 3.7.8 para corregir avisos aplicables al proyecto; lockfile pnpm actualizado. Se conservó el lockfile npm propio de API.
- Imágenes: la foto de noticias de 1086×1448 ya existía en `src/assets/images/propuesta_academica/primaria/marcha_de_alumnos.jpg` (hash SHA-256 idéntico al JPG público original), por lo que se reutiliza sin duplicar la fuente. El JPG público de 703 713 B se sustituyó por un respaldo comprimido de 224 562 B en la misma URL. `ArticleImage.astro` genera AVIF y WebP de 480/640/900 px en el build: el AVIF de 900 px es 107 608 B. `SiteHero.astro` genera WebP de 960/1440 px para sus imágenes de escritorio con `srcset` y `sizes`; las pantallas de hasta 640 px mantienen el diseño sin solicitar los héroes.
- Noticias: `ArticleList.astro` y la página de detalle usaban clases de Tailwind sin la integración correspondiente; una captura de la noticia publicada confirmó un SVG desproporcionado y una foto sin encuadre. `src/styles/articles.css` les da estilos compartidos explícitos. Se verificaron la lista en escritorio y el detalle en escritorio/móvil sin desbordamiento.
- Turnstile: `TurnstileLoader.astro` inyecta el script una sola vez al acercarse el formulario (margen de 500 px) o al interactuar; muestra error si la carga falla y permite reintentar. Las validaciones existentes de token, payload y Siteverify no se modificaron. En local se usó la clave oficial de prueba con `PUBLIC_API_URL` apuntando a localhost y `fetch` simulado; ningún envío llegó a producción.
- Animación: se retiró `@view-transition` global y ClientRouter exclusivo de admisiones; se mantuvieron los efectos sencillos de hover/carrusel. `prefers-reduced-motion` desactiva animaciones y transiciones. Botones y marcadores naranjas de admisiones usan texto azul oscuro para mejorar contraste.
- Documentación: `README.md`, `AGENTS.md`, `docs/arquitectura.md`, `docs/configuracion-cloudflare.md`, `docs/despliegue.md`, `docs/valana-desde-web.md` y esta memoria actualizados. El flujo de Valana se describe como vigente, sin pasos históricos que inviten a reaplicar migraciones.
- Informe de implementación: `docs/informe-optimizacion-2026-12-14.md` reúne métricas, tablas de imágenes, servicios, riesgos, publicación, reversión y las 66 rutas eliminadas individualmente.
- Pruebas: build Astro 42/42 rutas; `api-worker` 28/28 pruebas y build seco correctos; `corepack pnpm install --frozen-lockfile` correcto. Browser local 390×844 Slow 4G/CPU 4×: home sin descarga de héroes de escritorio ni desbordamiento; admisiones y contacto con Turnstile diferido, token de prueba y payload simulado correctos; otro estudiante conserva el apoderado. Los seis héroes se revisaron visualmente en escritorio 1440×900; inicio y admisiones se comprobaron además a 320, 768 y 1920 px sin desbordamiento horizontal. Capturas de la versión publicada frente a local, con el mismo viewport, mostraron paridad visual en inicio de escritorio/móvil y admisiones de escritorio; noticias mejoró intencionalmente. Menú móvil, cambio de idioma y navegación atrás/adelante correctos. Lighthouse local móvil en admisiones EN: Accesibilidad 100 y Buenas prácticas 100 después de corregir el contraste de números del menú y los nombres de enlaces sociales; SEO 92 por un enlace del toolbar de Astro dev, ajeno al build publicado. `git diff` de `api-worker/` y de rutas Nexo vacío.
- Auditoría de dependencias: `pnpm audit --prod` pasó de 13 avisos (4 altos, 8 moderados, 1 bajo) a 3 moderados transitivos de `css-what` bajo `svgo` en el procesamiento de SVG del build. No se procesan selectores SVG suministrados por visitantes en runtime. Queda pendiente una corrección compatible del árbol de dependencias, sin forzar una versión mayor de forma no validada.
- Video: ambas copias contienen el mismo recorrido institucional de aproximadamente 41,45 s por exteriores e interiores. Copia pública: 9 998 961 B, H.264 High, 1280×720 a 30 fps, AAC, añadida en `e3c691c` (2026-10-06). Copia fuente: 36 702 897 B, H.264 Constrained Baseline, 1820×1024 a 59,94 fps, AAC, añadida en `5c40725` (2026-10-02). Miniaturas privadas fuera de Git, en un directorio privado. No hubo referencias en código, CSS, Markdown ni solicitudes de red observadas. La retirada reduce el artefacto estático en 9 998 961 B y el checkout en 46 701 858 B; no se atribuye mejora de LCP al video.
- Libro de auditoría privado anterior a la retirada remota: 23 754 B, estructura ZIP validada y acceso restringido; no es un respaldo integral restaurable de D1. Contiene las solicitudes, entregas, notas e historial según la auditoría privada. No está en Git. D1 de producción no se escribió ni se modificó.
- Riesgos y límites: no hay métricas de campo p75 ni INP reales. Lighthouse comparó producción anterior y la tercera publicación bajo condiciones equivalentes; las corridas posteriores variaron incluso en páginas sin cambios. No se comprobó que las URLs públicas sin referencias internas carezcan de enlaces externos. La retirada remota de `boston-crm`, su aplicación/política Access y `REALTIME_HUB` sigue pendiente de autorización. La lectura remota del 2026-12-14 confirmó que `REALTIME_HUB` solo está vinculado al CRM entre 8 Workers, mientras el proveedor `Boston CRM One-time PIN` también lo usa FINANCIA y debe conservarse. Revalidar antes de actuar. Las tablas CRM en D1 y Nexo se conservaron.
- Reversión local: restaurar archivos desde el commit base y reinstalar con los lockfiles del commit anterior en una rama aislada; conservar el respaldo privado. Reversión futura del sitio: restaurar el despliegue anterior de `boston-web` o recompilar el commit anterior con las variables públicas vigentes. Nunca revertir mediante borrado de D1 ni cambios en Valana.

### Indicadores de artefacto reproducibles

| Indicador | Antes | Después local | Condición |
| --- | ---: | ---: | --- |
| Rutas estáticas | 42 | 42 | `astro build` |
| JPG público de noticia | 703 713 B | 224 562 B | Archivo en `/images/noticias/`; ahorro de 68,1 % en fallback |
| Noticia principal transferida | JPG 703 713 B | AVIF 900 px 107 608 B | Navegador compatible con AVIF; ahorro de 84,7 % |
| Héroe home escritorio, 2 imágenes | 305 168 B | 123 204 B | Variantes WebP 1440 px; ahorro de 59,6 % |
| Héroe admisiones escritorio, 2 imágenes | 296 254 B | 125 570 B | Variantes WebP 1440 px; ahorro de 57,6 % |
| CSS HTML por ruta | ~50–63 KiB inline | 0 KiB de CSS de componentes inline; 49 992 B externos home, 58 950 B externos admisiones | Bytes sin comprimir; CSS compartido cacheable entre rutas |
| Fuentes disponibles | Tres familias; ~100 KiB iniciales en admisiones según auditoría | Dos archivos WOFF2 de 35 508 y 48 260 B; solo el primero precargado | Build local; descarga inicial real sin medir |
| JS propio de build | Sin línea base comparable | Un bundle de 2 478 B más scripts inline | Build local; bytes sin comprimir |
| Avisos `pnpm audit --prod` | 13 | 3 moderados | Dependencias de la web, 2026-12-14 |

Las cifras de fuentes disponibles y CSS externo no equivalen a bytes transferidos en cada visita. Los resultados LCP de la sección 4 pertenecen a la auditoría anterior; no se comparan con estas métricas de artefacto. El primer build de la intervención medía 18 998 964 B y 190 archivos; el final se documenta en la sección 13. La sección siguiente registra una línea base compilada con el mismo procedimiento.

## 9. Validación final previa a publicación — 2026-12-14

- Autorización: el propietario aprobó los cambios locales y autorizó publicar exclusivamente `boston-web` tras validar; la retirada remota del CRM sigue pendiente de otra autorización. `origin/main` aún apuntaba al commit base `0d263cf0ae1df560f32259eee4bdac968b7a3d58` al iniciar la validación. El Worker web vigente era el despliegue `aaf587db-34ef-4a26-ab29-6dcdca299708`, versión `fcc0be82-4c30-4c2f-b5e3-3aaf61605c4b`; su commit no figura en los metadatos consultados. La configuración vigente usa fecha de compatibilidad `2026-10-06` y no tiene bindings de la API o D1.
- Revisión: 91 rutas preparadas, `git diff --check` limpio, `api-worker/` sin diff, las seis rutas legales de Nexo sin diff, sin secretos ni artefactos personales en el índice. `borrador.txt` y `prompt.txt` siguen sin seguimiento. Se retiraron de memoria e informe las rutas privadas exactas del equipo. Los componentes Astro restantes tienen imports vigentes; `legacy-supabase/` se conserva por recuperación.
- Builds aislados iniciales: commit base en un worktree y primera versión optimizada en esta rama; 42 rutas idénticas en ambos. Base: 35 422 321 B / 145 archivos; primera optimizada: 18 998 964 B / 190 archivos, reducción de 46,4 % en bytes, con 9 998 961 B correspondientes al video público retirado. El verificador local de referencias `href`, `src` y `srcset` encontró cero rutas faltantes entre las 42 páginas.
- Rendimiento de laboratorio: Lighthouse 13.8.0, móvil 390 × 844, 150 ms de latencia, 1600 Kbps de bajada, CPU 4×, dos ejecuciones con caché fría por ruta. Servidor estático Python HTTP/1.0 idéntico para ambos builds. LCP mediano base → optimizado: inicio ES 1401 → 2106 ms; admisiones 1246 → 2148; primaria 1311 → 1982; secundaria 1124 → 1710; contacto 1543 → 1725; noticias 673 → 1284; inicio EN 1387 → 1855. El CSS externo causa una regresión de LCP frío en este entorno, aunque reduce HTML repetido y se reutilizó desde caché al navegar de inicio a admisiones. Transferencia mediana en admisiones 2214 → 196 KiB, contacto 2282 → 726 KiB y noticias 864 → 215 KiB. Detalles de FCP, CLS, TBT, Speed Index, solicitudes y límites en el informe. TBT no es INP; no hay datos reales p75 verificados.
- Formularios: build aislado con clave oficial de prueba Turnstile y API local simulada. Admisión ES y contacto EN cargaron un único script al enfocar o acercarse; un formulario ya visible lo cargó sin interacción. Los POST fueron interceptados localmente, con los campos y endpoints existentes. Otro estudiante conservó el apoderado. Token vacío bloqueó el envío; un token nuevo permitió reintentar. Un fallo de carga simulado mostró error y la recuperación lo ocultó tras cargar el widget. Navegación atrás/adelante no duplicó formularios ni scripts. El selector de idioma en URL antiguas sin prefijo se corrigió y se verificó con `/admisiones/` → `/en/admisiones/`. Ningún formulario se envió a producción.
- API: 28/28 pruebas y typecheck/build seco correctos; sin migraciones ni despliegue de API. Auditoría de dependencias web: 3 moderadas transitivas, 0 altas y 0 críticas.
- D1: se exportó un SQL integral fuera de Git mediante lectura remota, de 22 169 B. Su restauración en SQLite en memoria recuperó ocho tablas y pasó `integrity_check`; la ACL del archivo permite solo al propietario, administradores y SYSTEM. El Excel de auditoría es distinto y no basta como copia integral. No se escribió ni restauró D1 de producción.
- CRM remoto: sigue publicado y protegido por Access. Entre ocho Workers solo `boston-crm` enlaza `REALTIME_HUB`; la consulta del namespace no mostró objetos persistidos y el código de la clase solo mantiene WebSockets, sin almacenamiento. El proveedor One-time PIN es compartido con FINANCIA. No se deshabilitó ni eliminó ningún recurso remoto del CRM.
- Ajustes finales posteriores a las mediciones: `Layout.astro` corrige el selector de idioma heredado en URL sin prefijo; `TurnstileLoader.astro` limpia el mensaje de fallo al recuperarse. El build final se recompiló con las variables públicas de producción, verificadas contra la web vigente sin mostrar sus valores; no incluye la clave de prueba ni la URL local. Las mediciones de Lighthouse corresponden al build inmediatamente anterior a estos ajustes de JavaScript; imágenes, CSS y fuentes no cambiaron.
- Estado al redactar esta entrada: validación local terminada; commit, publicación y verificaciones de producción pendientes. Reversión prevista: `wrangler rollback fcc0be82-4c30-4c2f-b5e3-3aaf61605c4b --name boston-web`, comprobar rutas y activos; no tocar API, D1 ni Valana.

## 10. Primera publicación y corrección de rendimiento — 2026-12-14

- El commit `8d5eb7c15af0fa492d4eacd5d801085747d470d0` se publicó por fast-forward en `origin/main` y `origin/codex/optimizacion-boston`, sin force push. Wrangler publicó solo `boston-web`: despliegue `c58d028a-16b8-4fc5-b5e5-992862566f0b`, versión `078b74e9-a5ca-4e64-a6f3-756beafc69e9`. Los IDs de despliegue de `boston-api` y `boston-crm` permanecieron iguales. Las 20 rutas y archivos públicos consultados respondieron 200, los enlaces y metadatos de ocho rutas principales existían, el menú móvil y cambio ES/EN funcionaron, y el endpoint de lectura `/api/salud` de `boston-api` devolvió 200. No se enviaron formularios. Turnstile real cargó un único script al enfocar admisiones; no se obtuvo un token automático en el navegador de prueba y no se afirmó un envío exitoso.
- Los CSS, fuentes e imágenes con hash del primer despliegue respondieron `Cache-Control: public, max-age=31536000, immutable`; al navegar de inicio ES a EN los CSS compartidos se reutilizaron con 0 B transferidos. Sin embargo, Lighthouse 13.8.0 móvil en la web real, dos ejecuciones por ruta y las mismas condiciones de la sección 9, confirmó regresión de LCP frío en las siete rutas: producción anterior → primer despliegue, inicio ES 2180 → 2458 ms; admisiones 1700 → 2353; primaria 1826 → 2555; secundaria 1866 → 2319; contacto 1903 → 2562; noticias 1328 → 1928; inicio EN 2056 → 2464. La transferencia sí cayó: admisiones 2192 → 137 KiB, contacto 2701 → 207 KiB, noticias 830 → 169 KiB. Los datos brutos de Lighthouse están fuera del repositorio; no son métricas reales de usuarios.
- Decisión: revertir solo la estrategia de CSS externo para recuperar el pintado inicial. Astro permite `build.inlineStylesheets: 'always'`. Un build aislado de la misma revisión, con esa única configuración cambiada, generó 42 rutas, 20 445 922 B y 159 archivos. Bajo el mismo servidor local, LCP mediano del build inline: inicio ES 1462 ms, admisiones 1300, primaria 1339, secundaria 1170, contacto 1297, noticias 877 e inicio EN 1383; todos mejores que el primer build externo. El TBT de inicio se movió de ~75 a ~350 ms porque el FCP más temprano sitúa tareas posteriores dentro de la ventana de TBT; no se presenta como INP. El CSS ya no se reutilizará como archivo independiente entre páginas, sacrificio documentado a favor del LCP frío. El artefacto sigue siendo ~42,3 % menor que la base por las optimizaciones restantes.
- Estado al redactar esta entrada: corrección local medida; pendiente commit, publicación final y medición posterior. El despliegue original previo a la intervención `aaf587db-34ef-4a26-ab29-6dcdca299708` / versión `fcc0be82-4c30-4c2f-b5e3-3aaf61605c4b` sigue disponible como reversión. No se cambió la API, D1, Access, DNS, Valana ni otros Workers.

## 11. Segunda publicación y reducción de imágenes heredadas — 2026-12-14

- El commit `6a5af3e393cdf2d4f8b1963abcd709177e9a4569` restauró CSS inline y avanzó por fast-forward en `main` y la rama de trabajo. Se publicó solo `boston-web`, despliegue `eb650c4f-32b5-4505-837d-5051881697a8`, versión `0d1e24ce-2814-4175-b704-59233b9b7ae6`. El build de 42 rutas mide 20 445 922 B. Veinte rutas y archivos respondieron 200, sin enlaces CSS externos; la fuente con hash conservó caché anual `immutable`. Menú móvil, idioma ES/EN, metadatos y WhatsApp comprobados; sin errores de consola. Turnstile real de contacto EN pasó de cero a un script y creó su widget al enfocar; no se envió el formulario. `boston-api` y `boston-crm` mantuvieron los mismos despliegues.
- Lighthouse móvil de producción, mismas condiciones y dos ejecuciones por ruta: LCP mediano producción anterior → segunda publicación: inicio ES 2180 → 1737 ms; admisiones 1700 → 1472; primaria 1826 → 1531; secundaria 1866 → 1403; contacto 1903 → 1472; noticias 1328 → 1118; inicio EN 2056 → 1525. Se corrigió la regresión de LCP del primer despliegue en las siete rutas. Son mediciones de laboratorio, no datos reales p75 ni INP. El CSS inline pierde caché independiente entre rutas; fuentes, imágenes y JS con hash conservan su caché.
- El reporte de red de `/primaria/` reveló tres fondos PNG heredados en `src/styles/global.css`: `robotica.png` 1 811 245 B, `ajedrez.png` 2 110 173 B y `nia_boston_libr.png` 1 852 994 B. CSS usa estas imágenes también en la ruta histórica de secundaria cuando existen los selectores. Se generaron derivados WebP de 800 px, calidad 82, con 29 540, 54 166 y 51 094 B; las fuentes PNG se conservan para recuperación y ya no se empaquetan. La sustitución de URL en CSS no cambia el contenido visual. El build local de esta tercera revisión mide 14 806 436 B y 159 archivos, 58,2 % menos bytes que el build base. Lighthouse local de `/primaria/`, dos ejecuciones bajo las mismas condiciones, pasó de ~5815 KiB a 308 KiB transferidos; LCP mediano 1339 → 1353 ms, sin mejora atribuida al cambio de imágenes que se muestran más abajo de la primera pantalla.
- Estado al redactar esta entrada: tercera revisión validada localmente, pendiente commit y despliegue controlado; no se han tocado API, D1, Valana, FINANCIA, Nexo ni los recursos remotos del CRM.

## 12. Tercera publicación y corrección de una referencia heredada — 2026-12-14

- El commit `41236debeddf901e67c4e5a6d5ffa338d2747ff0` se publicó por fast-forward en ambas ramas remotas. Wrangler publicó solo `boston-web`: despliegue `1ba4c1cd-9620-4fd9-9d44-2cf5d34eab78`, versión `1ddebcc1-213a-49c9-848c-eab51eba93f2`. Las 20 rutas y los tres WebP nuevos respondieron 200; estos activos tienen caché anual `immutable`. Los despliegues de API y CRM permanecieron iguales.
- Lighthouse móvil de producción, dos ejecuciones y mismas condiciones: LCP mediano inicio ES 1635 ms, admisiones 1484, primaria 1586, secundaria 1480, contacto 1567, noticias 1159 e inicio EN 1628. Todas las rutas siguen mejor que la producción anterior al proyecto. Transferencia de primaria 5787 → 261 KiB, admisiones 2192 → 132 KiB y noticias 830 → 167 KiB. La tabla completa con FCP, CLS, TBT, Speed Index, solicitudes y límites se incorporará al informe final; no hay p75 ni INP reales comprobados.
- Un navegador real detectó un único 404 en `/primaria/`: `/_astro/marcha_de_alumnos.BUPUx-Uv.jpg`. Los JSON de Lighthouse confirmaron que la referencia ya fallaba en la producción anterior. El cuarto fondo heredado de CSS apuntaba al JPG fuente, que Astro no incluía con ese nombre en `dist`. Se generó un WebP de 720 px, calidad 78, de 168 444 B desde el mismo JPG y se cambiaron las dos referencias CSS (primaria y secundaria). El JPG fuente, la URL pública de noticias y los derivados de artículos se conservaron.
- Build de la corrección: 42 rutas, 14 975 720 B y 160 archivos. Verificador de `url(...)` en los 42 HTML: siete URL de activos locales distintas, cero faltantes. Lighthouse local de primaria, dos ejecuciones, registró 472 KiB de transferencia, LCP mediano 1320 ms y cero respuestas HTTP ≥400; la imagen se revisó visualmente.
- Estado al redactar esta entrada: corrección del 404 validada localmente, pendiente commit y publicación final. No se modificó la API, D1, Access, Valana, FINANCIA, Nexo ni el CRM remoto.

## 13. Cuarta y quinta publicación; carga diferida de imagen — 2026-12-15

- El commit `905812f7d91a33ef2660c29f6a0cf5fc7a399148` corrigió el 404 y se publicó solo en `boston-web`: despliegue `841b1172-d1ea-4faf-8faf-363c8ce21c51`, versión `24439976-1a46-44c3-8bdd-7cc523720e25`. Las 21 rutas y recursos comprobados respondieron 200, incluido el nuevo WebP, con caché anual `immutable`. El navegador cargó los cuatro fondos sin 404 ni errores de consola. API y CRM mantuvieron los mismos IDs de despliegue.
- Las mediciones siguientes mostraron que el cuarto fondo de 168 444 B, servido desde CSS aunque situado muy por debajo del primer pliegue, se descargaba al abrir `/primaria/`. En ese periodo de alta variación del entorno, Lighthouse móvil en producción pasó a LCP 3576/3543 ms para primaria y 3286 ms para inicio, aunque inicio no había cambiado; no se atribuye toda esa variación al fondo. Se sustituyó el fondo CSS por una imagen Astro de 400 × 180 px, 26 736 B, con `loading="lazy"`; su presentación se revisó en el navegador.
- En un worktree aislado del commit `905812f`, dos corridas de cada variante bajo la misma carga local dieron: fondo CSS inmediato LCP 3703/3754 ms, TBT 922/991 ms y 472 KiB; imagen diferida LCP 2821/3168 ms, TBT 527/759 ms y 307 KiB. Medianas LCP 3729 → 2995 ms y transferencia 472 → 307 KiB. Este contraste simultáneo respalda la decisión; los valores absolutos no son métricas de campo ni son comparables con las corridas del día anterior por la variación del entorno.
- El commit `ec062b1f3ea401993b6e1d36e32cd20e0942ecca` se publicó por fast-forward en `main` y la rama de trabajo. Wrangler desplegó solo `boston-web`: despliegue `4b594f3e-395c-465b-a3c1-7cedd53880f6`, versión `8f3b01fe-e775-42bc-ba2b-4a8d4eecd42b`. El build final tiene 42 rutas, 14 831 832 B y 160 archivos. Las 21 rutas y recursos revisados respondieron 200; el WebP optimizado de 26 736 B tiene caché anual `immutable`. En el navegador público, la imagen estaba sin descargar a 3729 px del inicio, cargó al desplazarse y no hubo errores de consola. `boston-api` siguió en el despliegue `c4151264-f5ae-497d-87f1-d8727869384e` y `boston-crm` en `bee3f37b-203c-4666-bd64-c101df7e658f`.
- Dos corridas Lighthouse finales de `/primaria/` en producción, en el periodo variable, dieron LCP 3873/3758 ms y 261 KiB. Una corrida de control de inicio, cuyo HTML funcional no cambió, dio LCP 3286 ms frente a 1631/1640 ms en las mediciones anteriores. Por eso no se presenta una cifra final de mejora de LCP atribuible a la última corrección. El cambio sí elimina el 404, reduce 165 KiB de transferencia inicial y mantiene la imagen visible al llegar a la tarjeta. No hay datos reales p75/INP verificados ni envíos de formularios de producción.

## 14. Retirada remota exclusiva del CRM — 2026-12-15

- Autorización expresa del propietario para eliminar definitivamente la infraestructura remota exclusiva del CRM, sin modificar Valana, su VPS, la integración, D1, FINANCIA, Nexo, la web ni la API.
- Antes de actuar se revalidaron ocho Workers: solo `boston-crm` enlazaba `REALTIME_HUB` (`7f9403087e2643539879050c0e641749`); no tenía dominio personalizado ni ruta de zona. Su namespace listó cero objetos persistidos. `CrmRealtimeHub` en el commit base solo maneja WebSockets y no usa almacenamiento durable. La política Access `Boston CRM Administradores` (`63416d28-6a35-4ecb-aa34-973dcb95e74c`) pertenecía solo a la aplicación `Boston CRM` (`9e20b467-c00e-4aa7-9ce4-a92951229050`) y no era reutilizable. El proveedor `Boston CRM One-time PIN` (`f2b76253-43bf-4647-9705-17bdaa31ec00`) también estaba asignado a FINANCIA.
- Se comprobó el respaldo SQL privado existente, 22 169 B y SHA-256 `C2CD594BA802E34A224F7C48F4D38817DC2FEBC8249480196BE74C7FE4E3BD1D`: restauración en SQLite en memoria con siete tablas de usuario más `sqlite_sequence` e `integrity_check=ok`. No se leyó ni escribió el contenido de solicitudes durante esta operación; el archivo permanece fuera de Git.
- Secuencia ejecutada: se deshabilitaron `workers.dev` y URL de vista previa de `boston-crm`, mientras Access seguía activo; se eliminó el Worker sin `force`, y Cloudflare eliminó automáticamente su namespace Durable Object. Se confirmó que el Worker y el namespace ya no figuraban, manteniendo aún Access. Luego se eliminaron la política exclusiva y la aplicación Access. No se ejecutó una migración de D1 ni se desplegó la web o la API.
- Resultado verificado: `boston-crm.cueva-dev.workers.dev` devuelve 404; el Worker, namespace, política y aplicación CRM no figuran en Cloudflare. Boston Web, admisiones, contacto y una ruta Nexo devuelven 200; `/api/salud` devuelve 200. Los despliegues de `boston-web` (`4b594f3e-395c-465b-a3c1-7cedd53880f6`) y `boston-api` (`c4151264-f5ae-497d-87f1-d8727869384e`) no cambiaron. D1 `boston-web-db` (`50d20d93-7b59-4bd0-8d06-448fd5f61673`) conserva sus siete tablas de usuario; el Cron `*/5 * * * *` permanece. FINANCIA conserva el proveedor One-time PIN compartido. No se enviaron formularios ni se alteró Valana.
- Recuperación: el código CRM sigue en el historial de Git y el respaldo SQL privado permanece. Restaurar la aplicación exigiría un nuevo despliegue del Worker, recrear Access y provisionar un namespace Durable Object nuevo; el namespace eliminado no es recuperable por rollback. No hay impedimentos pendientes para la retirada autorizada.
