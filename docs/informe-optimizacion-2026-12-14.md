# Informe de implementación — Boston Web — 2026-12-14 y 15

## Estado y alcance

La implementación inicial quedó en `8d5eb7c`; la medición real detectó una regresión de LCP frío con CSS externo. La corrección inline desde `6a5af3e` recuperó el LCP en las siete rutas medidas. Tres fondos heredados de primaria se comprimieron en `41236de`. Un cuarto fondo con 404 se corrigió en `905812f` y pasó a imagen diferida en `ec062b1`, actualmente publicado como versión web `8f3b01fe-e775-42bc-ba2b-4a8d4eecd42b`. La arquitectura resultante es web Astro estática → Turnstile → `boston-api` → D1 → entrega/reintentos con Cron → Valana externa. Antes, el repositorio también contenía un CRM React/Worker privado independiente de ese flujo. Su código local se retiró, pero los recursos remotos y las tablas históricas se conservan. Nexo no se modificó.

La API, sus migraciones y Wrangler no tienen diff. No se modificaron Valana, sus datos o tokens, D1 de producción, solicitudes, estados, notas, historial, entregas ni Cron. El libro privado de la auditoría anterior está fuera de Git, verificado como ZIP y con acceso restringido; no es un respaldo integral restaurable de D1.

## Indicadores de la primera implementación (CSS externo)

| Indicador | Antes | Después | Mejora | Condiciones de medición |
| --- | ---: | ---: | ---: | --- |
| Rutas generadas | 42 | 42 | Sin pérdida | Build local Astro |
| JPG público de noticia | 703 713 B | 224 562 B | −68,1 % | Misma URL, fallback JPEG |
| Imagen de noticia en AVIF | 703 713 B JPG | 107 608 B AVIF | −84,7 % | Variante 900 px en navegador compatible |
| Dos imágenes del héroe de inicio | 305 168 B | 123 204 B | −59,6 % | Variante WebP 1440 px, escritorio |
| Dos imágenes del héroe de admisiones | 296 254 B | 125 570 B | −57,6 % | Variante WebP 1440 px, escritorio |
| CSS en HTML | ~50–63 KiB inline | CSS de componentes externo | Reutilizable entre rutas | Build; home 49 992 B externos, admisiones 58 950 B externos, sin comprimir |
| Familias tipográficas | 3 | 2 | Poppins retirada | Montserrat e Inter; WOFF2 35 508 + 48 260 B disponibles, solo Montserrat precargada |
| JS propio de build | Sin dato comparable | 2 478 B de bundle más scripts inline | No se atribuye mejora numérica | Archivos sin comprimir; no incluye analítica externa |
| Avisos `pnpm audit --prod` | 13 (4 altos) | 3 moderados | −10 avisos | Árbol de dependencias web al 2026-12-14 |
| Video en Static Assets | 9 998 961 B | 0 B | −9 998 961 B | No se descargaba al navegar; no se atribuye mejora de LCP |

Los LCP móviles anteriores (home ES 1,493 s, admisiones 1,239 s, primaria 1,328 s, secundaria 1,366 s, contacto 2,350 s, noticias 1,163 s, home EN 1,373 s) eran de la auditoría previa con 390×844, Slow 4G, CPU 4× y caché fría. No hay LCP, FCP, CLS, TBT, INP, Lighthouse Performance ni p75 comparables **después**: el código nuevo aún no está publicado y no se mezclan mediciones de producción con el servidor local. `dist` final suma 18 998 964 B y 190 archivos, sin una línea base idéntica de tamaño total.

## Imágenes y video

| Imagen / uso | Ruta fuente | Dimensiones originales | Antes | Después servido | Formato y acción | Reducción | Validación visual |
| --- | --- | ---: | ---: | ---: | --- | ---: | --- |
| Noticia Día de las Américas | Fuente existente `src/assets/images/propuesta_academica/primaria/marcha_de_alumnos.jpg`; URL pública conservada | 1086×1448 | 703 713 B | 107 608 B a 900 px; fallback 224 562 B | AVIF/WebP 480/640/900 px durante build; JPEG público comprimido | 84,7 % en AVIF 900 px | Detalle escritorio y móvil, encuadre correcto |
| Inicio, fondo + primer plano | `src/assets/images/heroes/inicio-*` | ~1815×867 | 305 168 B | 123 204 B | WebP 1440 px, `srcset` 960/1440/original | 59,6 % | Inicio escritorio y móvil |
| Nosotros, fondo | `src/assets/images/nosotros/campus-boston-hero.webp` | 1920×768 | 149 800 B | 73 214 B | WebP 1440 px | 51,1 % | Captura de escritorio revisada |
| Primaria, fondo + primer plano | `src/assets/images/heroes/primaria-*` | ~1994×789 | 369 238 B | 143 298 B | WebP 1440 px | 61,2 % | Captura de escritorio revisada |
| Secundaria, fondo + primer plano | `src/assets/images/heroes/secundaria-*` | ~1983×793 | 279 160 B | 106 606 B | WebP 1440 px | 61,8 % | Captura de escritorio revisada |
| Admisiones, fondo + primer plano | `src/assets/images/heroes/admisiones-*` | 1983×793 | 296 254 B | 125 570 B | WebP 1440 px | 57,6 % | Capturas de escritorio y móvil revisadas |
| Contacto, fondo + primer plano | `src/assets/images/heroes/contacto-*-updated.webp` | 1672×941 | 271 248 B | 111 622 B | WebP 1440 px | 58,9 % | Capturas de escritorio y móvil revisadas |

En móvil hasta 640 px las imágenes de héroe quedan excluidas por `<source media>`; DevTools confirmó que no se solicitaron en inicio móvil. Estos pesos representan variantes de 1440 px; el navegador puede elegir otra según tamaño, densidad y caché. La fuente original se conserva para generar derivados. Se revisaron 77 archivos de imagen; la foto de noticia ya existía en `src/assets`, con SHA-256 idéntico al JPG público original, y se reutilizó sin duplicarla. Se eliminaron 20 de `src/assets` sin coincidencias en imports, CSS, Markdown, rutas dinámicas ni configuración. Se conservaron URLs de `public/images` sin referencia interna porque podrían tener enlaces externos.

Las dos versiones del video muestran el mismo recorrido institucional de ~41,45 s por campus, aulas y zonas interiores. La pública (9 998 961 B) es H.264 High 1280×720/30 fps con AAC, añadida en `e3c691c` el 2026-10-06. La fuente (36 702 897 B) es H.264 Constrained Baseline 1820×1024/59,94 fps con AAC, añadida en `5c40725` el 2026-10-02. Miniaturas representativas de los segundos 2, 8 y 20 de cada versión quedaron fuera del repositorio, en un directorio privado. No hubo referencias de código ni descargas observadas. La eliminación reduce el checkout en 46 701 858 B y `dist` en 9 998 961 B frente al mismo build con video; no mejora por sí sola la carga de las páginas observadas.

## Código retirado

| Componente eliminado | Ruta o recurso | Motivo | Evidencia de que era innecesario |
| --- | --- | --- | --- |
| CRM frontend, Worker, configuración y pruebas | `crm/` (26 archivos) | Valana gestiona las solicitudes; el CRM no interviene en el flujo | Sin imports desde web o API; Worker independiente; respaldo privado verificado |
| Formularios React anteriores | `src/components/AdmissionsForm.jsx`, `AdmissionsForm.tsx` | Formularios vigentes son Astro | Ninguna ruta los importa; formularios Astro probados |
| Integración y paquetes React | `@astrojs/react`, `react`, `react-dom`, `astro.config.mjs` | No hay islas React vigentes | Sin imports/hidratación React en rutas activas; build 42/42 |
| Componentes y demos | `src/reference/` (6), `BlogHighlights.astro`, `Features.astro`, `LevelAccess.astro`, `Pillars.astro`, `Testimonials.astro` | Demos y componentes sin uso | Búsqueda de imports en `src/` sin consumidores |
| Utilidad antigua | `src/utils/langDetector.ts` | Header solo usaba su tipo; detector runtime obsoleto | Tipo sustituido localmente; build correcto |
| Endpoints MySQL | `legacy-backend/api/admissions.ts`, `contact.ts` | Implementación anterior fuera de producción | Rutas activas usan Worker API; sin imports ni despliegue |
| Archivos multimedia | `public/videos/recorrido_bbs.mp4`, copia en `src/assets/.../tour_virtual/` | Sin uso actual | Inspección de contenido, referencias y red |
| Imágenes sin uso | 20 archivos de `src/assets/images/admision/`, `home/pilares/`, `identidad/`, `nosotros/` y `propuesta_academica/` | No participan en build ni páginas | Inventario por nombre y búsqueda de imports, CSS, Markdown y rutas dinámicas; lista exacta en diff de Git |
| Lockfile y manual CRM | `package-lock.json` de raíz, `docs/crm.md` | Web usa pnpm y CRM ya no se opera desde el repositorio | `packageManager` y lockfile pnpm; API mantiene su `package-lock.json` |

Se conservaron las migraciones históricas de `api-worker/` y `legacy-supabase/`, las tablas CRM de D1, Nexo y los archivos preexistentes `borrador.txt` y `prompt.txt`. No se reescribió el historial de Git. La lista individual de todas las rutas eliminadas se obtiene de `git diff --cached --name-only` en esta rama.

La revisión final de los componentes restantes confirmó imports vigentes para `ImageBandShade`, `FeatureStrip`, `ActionPanel`, `PrivacyPolicy` y `NexoLegalPage`, además de los componentes de páginas y formularios. `TurnstileLoader` está importado por los dos formularios. No se retiraron porque intervienen en rutas actuales. `legacy-supabase/` permanece por su utilidad histórica para recuperación, sin ejecutarse en el build ni en producción. Las seis rutas legales de Nexo y la carpeta `api-worker/` no tienen diferencias frente al commit base.

## Comparación local de builds de producción

Ambos builds generaron las mismas 42 rutas. Se sirvieron con el mismo `python -m http.server` en puertos locales separados. Lighthouse 13.8.0: viewport móvil 390 × 844, latencia 150 ms, bajada 1600 Kbps, subida 750 Kbps, CPU 4× más lenta, caché fría. Cada cifra es la mediana de dos ejecuciones. Este servidor responde HTTP/1.0 y no comprime como Cloudflare; las cifras absolutas no predicen la producción.

| Ruta | Versión | Performance / 100 | FCP ms | LCP ms | CLS | TBT ms | Speed Index ms | Transferencia KiB | Solicitudes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Inicio ES | Base | 97 | 1401 | 1401 | 0 | 186 | 1433 | 281 | 18 |
| Inicio ES | Optimizada | 96 | 2106 | 2106 | 0 | 75 | 2113 | 260 | 18 |
| Admisiones | Base | 96 | 1246 | 1246 | 0 | 222 | 1275 | 2214 | 29 |
| Admisiones | Optimizada | 93,5 | 2148 | 2148 | 0 | 202 | 2174 | 196 | 18 |
| Primaria | Base | 100 | 1311 | 1311 | 0 | 24 | 1331 | 5837 | 19 |
| Primaria | Optimizada | 97,5 | 1982 | 1982 | 0 | 73 | 1998 | 5816 | 21 |
| Secundaria | Base | 99,5 | 1124 | 1124 | 0 | 67 | 1159 | 216 | 15 |
| Secundaria | Optimizada | 99 | 1710 | 1710 | 0 | 81 | 1726 | 195 | 16 |
| Contacto | Base | 98 | 1543 | 1543 | 0 | 117 | 1716 | 2282 | 30 |
| Contacto | Optimizada | 98 | 1725 | 1725 | 0 | 100 | 1740 | 726 | 34 |
| Noticias | Base | 100 | 673 | 673 | 0 | 0 | 730 | 864 | 15 |
| Noticias | Optimizada | 100 | 1284 | 1284 | 0 | 37 | 1300 | 215 | 15 |
| Inicio EN | Base | 97 | 1387 | 1387 | 0 | 180 | 1415 | 281 | 18 |
| Inicio EN | Optimizada | 98 | 1855 | 1855 | 0 | 0 | 1859 | 260 | 18 |

La transferencia incluye recursos de terceros. El Turnstile cargado al inicio explica gran parte de los 2,2 MiB de admisiones anteriores; su carga diferida elimina esa transferencia antes de acercarse al formulario. El LCP frío local **empeora en todas las rutas** porque el CSS externo bloquea el pintado en este servidor; no se oculta esa regresión. En una navegación local de inicio a admisiones, los CSS con hash de Footer y SiteHero se reutilizaron desde caché con transferencia de 0 B. Esa observación de caché caliente no equivale a una puntuación Lighthouse caliente. TBT es tiempo de bloqueo total de laboratorio, no INP ni p75 real.

La revisión funcional posterior a las mediciones corrigió dos detalles de JavaScript (menos de 1,3 KiB netos en `dist`): el selector de idioma en URL antiguas sin prefijo y la limpieza del mensaje tras recuperar Turnstile. Los JSON de Lighthouse corresponden al build inmediatamente anterior a esos dos ajustes; se recompiló el build final y se repitieron las pruebas funcionales, sin cambiar imágenes, fuentes ni CSS.

El artefacto estático completo pasó de 35 422 321 B y 145 archivos a 18 998 964 B y 190 archivos (−46,4 % en bytes) en el primer build externo; el video retirado representa 9 998 961 B de esa diferencia. Los archivos nuevos son mayormente variantes de imagen generadas durante el build.

## Primera publicación y corrección del CSS

El primer commit `8d5eb7c` se publicó por fast-forward en `main` y la rama de trabajo. Cloudflare publicó solo `boston-web`: despliegue `c58d028a-16b8-4fc5-b5e5-992862566f0b`, versión `078b74e9-a5ca-4e64-a6f3-756beafc69e9`. Veinte rutas y archivos dieron 200; el CSS con hash tuvo caché anual `immutable` y se reutilizó con 0 B transferidos. El Worker API y el CRM conservaron sus versiones; no hubo envíos de formularios.

Lighthouse 13.8.0 repitió dos ejecuciones móviles por ruta sobre producción anterior y primera publicación, con las condiciones indicadas arriba. Medianas:

| Ruta | LCP anterior ms | LCP primer despliegue ms | Transferencia anterior KiB | Transferencia primer despliegue KiB |
| --- | ---: | ---: | ---: | ---: |
| Inicio ES | 2180 | 2458 | 210 | 195 |
| Admisiones | 1700 | 2353 | 2192 | 137 |
| Primaria | 1826 | 2555 | 5787 | 5774 |
| Secundaria | 1866 | 2319 | 148 | 134 |
| Contacto | 1903 | 2562 | 2701 | 207 |
| Noticias | 1328 | 1928 | 830 | 169 |
| Inicio EN | 2056 | 2464 | 210 | 195 |

La regresión de LCP frío se confirmó en las siete rutas, pese al ahorro de transferencia. Se probó `build.inlineStylesheets: 'always'` en un build aislado con los demás cambios idénticos. También se sirvió con el mismo servidor local y se midió dos veces por ruta:

| Ruta | LCP local con CSS externo ms | LCP local con CSS inline ms | Performance inline / 100 | TBT inline ms |
| --- | ---: | ---: | ---: | ---: |
| Inicio ES | 2106 | 1462 | 91,5 | 350 |
| Admisiones | 2148 | 1300 | 94,5 | 259 |
| Primaria | 1982 | 1339 | 99 | 110 |
| Secundaria | 1710 | 1170 | 99,5 | 105 |
| Contacto | 1725 | 1297 | 97 | 180 |
| Noticias | 1284 | 877 | 100 | 51 |
| Inicio EN | 1855 | 1383 | 89,5 | 418 |

En escritorio local, LCP mediano con CSS inline: inicio 824 ms y admisiones 860 ms. El TBT de inicio es mayor con CSS inline, en parte porque el FCP más temprano mueve tareas existentes dentro de la ventana que mide TBT. No equivale a INP. El build inline genera 20 445 922 B y 159 archivos, aún 42,3 % menos bytes que la base. Renuncia al caché separado de CSS entre páginas para recuperar el primer pintado; los activos de imagen, fuente y JavaScript con hash conservan su caché.

La corrección `6a5af3e` se publicó únicamente en `boston-web`: despliegue `eb650c4f-32b5-4505-837d-5051881697a8`, versión `0d1e24ce-2814-4175-b704-59233b9b7ae6`. Las 20 rutas y archivos consultados respondieron 200. No aparecieron errores de consola en inicio ni contacto móvil; menú, idioma, WhatsApp y metadatos funcionaron. La clave real de Turnstile cargó un widget al acercarse al contacto EN, sin enviar formulario. Los despliegues de API y CRM permanecieron iguales.

| Ruta | LCP producción anterior ms | LCP segunda publicación inline ms | Mejora de LCP | Transferencia anterior KiB | Transferencia inline KiB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Inicio ES | 2180 | 1737 | 20,3 % | 210 | 193 |
| Admisiones | 1700 | 1472 | 13,4 % | 2192 | 132 |
| Primaria | 1826 | 1531 | 16,2 % | 5787 | 5769 |
| Secundaria | 1866 | 1403 | 24,8 % | 148 | 131 |
| Contacto | 1903 | 1472 | 22,6 % | 2701 | 667 |
| Noticias | 1328 | 1118 | 15,8 % | 830 | 167 |
| Inicio EN | 2056 | 1525 | 25,8 % | 210 | 193 |

Las cifras son medianas de dos ejecuciones Lighthouse móviles con caché fría bajo condiciones equivalentes, no métricas de usuarios reales. La transferencia de contacto varió según la carga de recursos externos de Turnstile; ambos resultados son inferiores a la producción anterior.

### Tres fondos heredados de primaria

En `/primaria/`, tres imágenes PNG de `src/styles/global.css` sumaban 5 774 412 B de origen y dominaban la transferencia de la página. Se generaron WebP de 800 px y calidad 82 a partir de las mismas fuentes: `robotica` 1 811 245 → 29 540 B; `ajedrez` 2 110 173 → 54 166 B; `nia_boston_libr` 1 852 994 → 51 094 B. Se revisaron visualmente los tres derivados. Los PNG originales se conservaron en `src/assets` para futura recuperación, sin referencias de runtime. El build actualizado quedó en 14 806 436 B / 159 archivos, 58,2 % menos bytes que la base. Lighthouse local de primaria, dos ejecuciones, bajó de ~5815 a 308 KiB transferidos; su LCP permaneció cerca de 1,35 s porque estas imágenes aparecen después de la primera pantalla.

El commit `41236de` se publicó solo en `boston-web`: despliegue `1ba4c1cd-9620-4fd9-9d44-2cf5d34eab78`, versión `1ddebcc1-213a-49c9-848c-eab51eba93f2`. Las 20 rutas revisadas y los tres WebP nuevos respondieron 200, con caché anual para los activos con hash. Dos ejecuciones Lighthouse en producción dieron LCP mediano de 1635 ms en inicio, 1484 en admisiones, 1586 en primaria, 1480 en secundaria, 1567 en contacto, 1159 en noticias y 1628 en inicio EN; todos mejoraron respecto a la producción anterior. Primaria transfirió 261 KiB frente a 5787 KiB antes.

Comparación completa de la producción anterior con la **tercera publicación** (`41236de`), antes de corregir el cuarto fondo. Medianas de dos ejecuciones móviles por ruta bajo las mismas condiciones de laboratorio. FCP y LCP coincidieron en estas corridas; CLS fue cero. Las puntuaciones de Performance y el TBT no mejoraron en todas las rutas.

| Ruta | Versión | Performance / 100 | FCP ms | LCP ms | CLS | TBT ms | Speed Index ms | Transferencia KiB | Solicitudes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Inicio ES | Anterior | 95 | 2180 | 2180 | 0 | 128 | 2193 | 210 | 19 |
| Inicio ES | Tercera | 96 | 1635 | 1635 | 0 | 191 | 1652 | 193 | 16 |
| Admisiones | Anterior | 98,5 | 1700 | 1700 | 0 | 100 | 1716 | 2192 | 30 |
| Admisiones | Tercera | 98 | 1484 | 1484 | 0 | 152 | 1494 | 132 | 13 |
| Primaria | Anterior | 98,5 | 1826 | 1826 | 0 | 56 | 1849 | 5787 | 20 |
| Primaria | Tercera | 98 | 1586 | 1586 | 0 | 124 | 1594 | 261 | 17 |
| Secundaria | Anterior | 97 | 1866 | 1866 | 0 | 110 | 1889 | 148 | 16 |
| Secundaria | Tercera | 98,5 | 1480 | 1480 | 0 | 128 | 1487 | 131 | 13 |
| Contacto | Anterior | 97,5 | 1903 | 1903 | 0 | 112 | 2048 | 2701 | 46 |
| Contacto | Tercera | 98,5 | 1567 | 1567 | 0 | 123 | 1579 | 667 | 29 |
| Noticias | Anterior | 100 | 1328 | 1328 | 0 | 0 | 1425 | 830 | 16 |
| Noticias | Tercera | 100 | 1159 | 1159 | 0 | 78 | 1179 | 167 | 14 |
| Inicio EN | Anterior | 97 | 2056 | 2056 | 0 | 96 | 2077 | 210 | 19 |
| Inicio EN | Tercera | 96,5 | 1628 | 1628 | 0 | 173 | 1638 | 193 | 16 |

La inspección de red del cuarto programa de `/primaria/` descubrió un 404 en `/_astro/marcha_de_alumnos.BUPUx-Uv.jpg`, presente también en los JSON de la producción anterior. Se generó `marcha_de_alumnos_programa.webp` de 720 px y 168 444 B desde el JPG fuente ya usado en noticias. El commit `905812f` lo publicó como fondo CSS y eliminó el 404: 21 rutas y recursos respondieron 200. No obstante, el CSS descargaba esa imagen de 168 KiB al abrir la página aunque su tarjeta aparecía a unos 3700 px del inicio. El commit `ec062b1` la reemplazó por una imagen Astro de 400 × 180 px, 26 736 B, con carga diferida. La fuente JPG y la URL pública de noticias permanecen. El build final genera 42 rutas, 14 831 832 B y 160 archivos.

La comparación local simultánea, dos corridas Lighthouse móviles por variante bajo la misma carga, dio fondo CSS inmediato LCP 3703/3754 ms, TBT 922/991 ms, 472 KiB; imagen diferida LCP 2821/3168 ms, TBT 527/759 ms, 307 KiB. Medianas de LCP 3729 → 2995 ms. En producción final, 21 rutas y recursos dieron 200, el WebP optimizado respondió con caché anual `immutable`, el navegador no lo descargó al abrir `/primaria/` y lo mostró al desplazarse, sin errores de consola. El despliegue final de `boston-web` es `4b594f3e-395c-465b-a3c1-7cedd53880f6`, versión `8f3b01fe-e775-42bc-ba2b-4a8d4eecd42b`.

Las corridas Lighthouse posteriores variaron incluso en inicio, página que no cambió entre estas versiones: LCP de 1631/1640 ms en la tercera publicación y 3286 ms en la corrida de control posterior. Primaria pasó de 3576/3543 ms con el fondo CSS a 3873/3758 ms con la imagen diferida en ese periodo. No atribuimos esa diferencia de producción a la imagen porque el control también se ralentizó; la prueba local simultánea sí aísla el cambio. Se verifican el 404 corregido y 165 KiB menos de transferencia inicial. No hay métricas de campo p75 ni INP reales.

## Servicios

| Servicio | Estado anterior | Estado local resultante | Estado en producción | Acción pendiente |
| --- | --- | --- | --- | --- |
| `boston-web` | Sitio Astro con CRM coexistente en repo | Web sin React, imágenes responsive, CSS inline y Turnstile diferido | Quinta versión publicada; cuarto fondo sin 404 y diferido | Observar datos de campo cuando existan |
| `boston-api` | API/Valana/D1/Cron | Sin cambios | Intacto | Ninguna en esta intervención |
| `boston-web-db` | Solicitudes e históricos | Sin cambios | Intacto | Conservar todas las tablas y datos |
| `boston-crm` | Worker privado | Código local retirado | No retirado por esta intervención | Verificar exclusividad y retirar con autorización específica |
| Cloudflare Access CRM | Aplicación y política | Sin configuración local operativa | No retiradas por esta intervención | Retirar después de cerrar Worker/rutas; no borrar proveedor compartido |
| Proveedor One-time PIN | Compartido con FINANCIA | Sin cambios | Activo | Conservarlo aunque lleve el nombre «Boston CRM» |
| `REALTIME_HUB` | Durable Object del CRM | Binding local retirado con CRM | No retirado por esta intervención | Verificar exclusividad y retirar con autorización específica |
| Valana | Sistema externo receptor | Sin cambios | Intacto | Ninguna |
| Nexo | Páginas legales públicas | Sin cambios | Intacto | Revisión independiente posterior |

### Recursos CRM pendientes de retirada remota

La comprobación de lectura del 2026-12-14 encontró el Worker `boston-crm` publicado en `boston-crm.cueva-dev.workers.dev`, sin dominio personalizado ni ruta de zona asociada. Tiene Static Assets, un binding `DB` a la **misma** D1 `boston-web-db`, dos variables de texto de configuración y el binding `REALTIME_HUB` a la clase `CrmRealtimeHub`. El inventario de ocho Workers solo encontró este binding durable en `boston-crm`. La aplicación Access `Boston CRM` protege ese hostname y usa la política exclusiva `Boston CRM Administradores`. El proveedor de identidad `Boston CRM One-time PIN` también está asignado a FINANCIA: **conservarlo**. D1 y sus tablas CRM históricas también se conservan.

La clase `CrmRealtimeHub` del código base acepta WebSockets y retransmite eventos en memoria; no llama a almacenamiento durable. La consulta de objetos persistidos de su namespace devolvió cero. Retirarla cerraría conexiones WebSocket activas, pero no se identificó estado propio persistido fuera de D1. Revalidar la versión desplegada y la ausencia de almacenamiento justo antes de la segunda operación.

Hay un libro de auditoría privado anterior, pero no sustituye un respaldo de base de datos. Se hizo una exportación SQL integral de D1 **fuera de Git**, de 22 169 B; se importó en SQLite en memoria, se recuperaron ocho tablas y `PRAGMA integrity_check` devolvió `ok`. El archivo heredó una ACL limitada a usuario propietario, administradores y SYSTEM. No se ejecutó una restauración sobre D1 ni se cambió ningún registro remoto.

Para la segunda operación, revalidar el inventario y el respaldo privado; mantener Access mientras se deshabilita el subdominio `workers.dev` del CRM y se comprueba que su URL deja de servir la aplicación; retirar después el Worker exclusivo, la aplicación Access y su política. La eliminación de la clase/namespace Durable Object requiere una migración específica de `deleted_classes` y es irreversible: prepararla y autorizarla por separado tras reconfirmar que no hay almacenamiento. No borrar el proveedor One-time PIN compartido, D1, sus tablas, el Worker API ni recursos de FINANCIA. No se ha ejecutado ninguna de esas retiradas remotas.

## Verificación y limitaciones

- Web: instalación congelada correcta, build 42/42 rutas y sitemap; CSS inline y regla de caché `public/_headers` para activos con hash. Los nuevos WebP publicados respondieron HTTP 200 con `Cache-Control: public, max-age=31536000, immutable`. Home móvil 390×844 Slow 4G/CPU 4× sin héroes de escritorio ni desbordamiento; home escritorio 1440×900 con variantes de 1440 px y presentación conservada. Inicio y admisiones a 320, 768 y 1920 px sin desbordamiento horizontal. Los seis héroes se revisaron en capturas de escritorio. Las capturas de inicio de escritorio/móvil y admisiones de escritorio se compararon con producción y conservaron la presentación. Noticias: el detalle publicado mostraba un SVG gigante por clases Tailwind sin estilos; el detalle local y el listado ya tienen estilos compartidos, imagen encuadrada y ningún desbordamiento en escritorio/móvil.
- Formularios: clave oficial de prueba Turnstile, URL de API local y `fetch` simulado. Admisiones ES y contacto EN cargaron un único script al acercarse, obtuvieron token y mostraron confirmación. El flujo de otro estudiante conservó los datos del apoderado. Los payloads mantuvieron sus campos y endpoints. No se enviaron formularios a producción.
- API: 28/28 pruebas, typecheck y build seco correctos; `git diff` de `api-worker/` vacío. No se ejecutaron migraciones, no se modificó D1 de producción y no se alteró Valana. Rutas Nexo sin diff.
- Accesibilidad: contraste de botones/marcadores de admisiones mejorado; movimiento reducido respetado; iconos de noticias dimensionados. El menú móvil, selector de idioma y navegación atrás/adelante se comprobaron en navegador. Lighthouse local móvil de admisiones EN pasó de 96 a 100 en Accesibilidad tras corregir el número del menú y los enlaces sociales; Buenas prácticas 100. SEO local 92 por el enlace «Learn more» del toolbar de Astro dev, ausente en el build de producción. Lighthouse Performance de producción se midió como consta arriba.
- Seguridad: 3 avisos moderados transitivos de `css-what` en `svgo` de build. No se procesa SVG proporcionado por visitantes en runtime. Una actualización forzada de su versión mayor no se aplicó sin prueba de compatibilidad.
- Limitaciones: no hay métricas posteriores de campo ni p75/INP reales; las mediciones Lighthouse de producción son de laboratorio; no se verificaron enlaces externos a imágenes públicas históricas; la retirada remota del CRM sigue pendiente. La lectura remota del 2026-12-14 revisó 8 Workers y 4 aplicaciones Access: el objeto durable solo estaba vinculado al CRM; la política Access pertenece a su aplicación; el proveedor One-time PIN también está permitido en FINANCIA y no debe eliminarse. Revalidar justo antes de cualquier retirada. El build validó las 42 rutas.

## Publicación y reversión

Se revisó el diff y se publicó `boston-web` con Wrangler tras compilar con las variables públicas vigentes. Se verificaron rutas, CSS inline, imágenes y formularios en un entorno aislado sin crear registros en Valana. La corrección del cuarto fondo 404 está publicada y comprobada en producción. La retirada remota de CRM es una segunda operación: revalidar que Worker, aplicación/política Access y Durable Object siguen siendo exclusivos; conservar respaldo, D1 y el proveedor One-time PIN compartido con FINANCIA; cerrar primero Worker/rutas; después retirar Access y recursos exclusivos. Ver [guía de Cloudflare](configuracion-cloudflare.md).

Reversión: restaurar la versión previa a la intervención `fcc0be82-4c30-4c2f-b5e3-3aaf61605c4b` de `boston-web` o recompilar el commit base con las variables públicas vigentes. Para CRM remoto, restaurar Worker y Access antes de habilitar rutas. Nunca revertir borrando D1 ni alterando Valana. El propietario autorizó y se ejecutó la publicación exclusiva de `boston-web`.

## Anexo: rutas eliminadas (inventario exacto, 66 archivos)

- `crm/.env.example`
- `crm/index.html`
- `crm/package-lock.json`
- `crm/package.json`
- `crm/src/Auth.tsx`
- `crm/src/Icono.tsx`
- `crm/src/Realtime.tsx`
- `crm/src/lib/api.ts`
- `crm/src/main.tsx`
- `crm/src/pages/Contactos.tsx`
- `crm/src/pages/Dashboard.tsx`
- `crm/src/pages/DetallePostulacion.tsx`
- `crm/src/pages/Metricas.tsx`
- `crm/src/pages/Postulaciones.tsx`
- `crm/src/styles.css`
- `crm/src/types.ts`
- `crm/tsconfig.json`
- `crm/vite.config.ts`
- `crm/worker/constantes.ts`
- `crm/worker/consultas.ts`
- `crm/worker/fechas.ts`
- `crm/worker/index.test.ts`
- `crm/worker/index.ts`
- `crm/worker/main.ts`
- `crm/worker/realtime.ts`
- `crm/wrangler.jsonc`
- `docs/crm.md`
- `legacy-backend/api/admissions.ts`
- `legacy-backend/api/contact.ts`
- `package-lock.json`
- `public/videos/recorrido_bbs.mp4`
- `src/assets/images/admision/atencion.png`
- `src/assets/images/admision/atencion_2.png`
- `src/assets/images/home/pilares/shaun.png`
- `src/assets/images/identidad/banners/sliders_1.jpg`
- `src/assets/images/identidad/banners/sliders_2.jpg`
- `src/assets/images/identidad/banners/sliders_3.jpg`
- `src/assets/images/identidad/logo_boston/logo_png_01.svg`
- `src/assets/images/identidad/logo_boston/logo_png_02.svg`
- `src/assets/images/identidad/logo_boston/logo_svg.svg`
- `src/assets/images/nosotros/diversidad-cultural.webp`
- `src/assets/images/propuesta_academica/infraestructura_y_vida_bbs/instalaciones/aula_secundaria.png`
- `src/assets/images/propuesta_academica/infraestructura_y_vida_bbs/instalaciones/laboratorio_ajedrez.png`
- `src/assets/images/propuesta_academica/infraestructura_y_vida_bbs/instalaciones/laboratorio_robotica.jpg`
- `src/assets/images/propuesta_academica/infraestructura_y_vida_bbs/instalaciones/pasadizo.jpg`
- `src/assets/images/propuesta_academica/infraestructura_y_vida_bbs/instalaciones/patio.png`
- `src/assets/images/propuesta_academica/infraestructura_y_vida_bbs/tour_virtual/recorrido_bbs.mp4`
- `src/assets/images/propuesta_academica/primaria/alumno_exponiendo.jpg`
- `src/assets/images/propuesta_academica/primaria/premiacion.png`
- `src/assets/images/propuesta_academica/programas/semillero.jpg`
- `src/assets/images/propuesta_academica/secundaria/expo.png`
- `src/assets/images/propuesta_academica/secundaria/niaboston.jpg`
- `src/components/AdmissionsForm.jsx`
- `src/components/AdmissionsForm.tsx`
- `src/components/BlogHighlights.astro`
- `src/components/Features.astro`
- `src/components/LevelAccess.astro`
- `src/components/Pillars.astro`
- `src/components/Testimonials.astro`
- `src/reference/footers-preview.astro`
- `src/reference/level-cards-demo.astro`
- `src/reference/niveles-redesign.astro`
- `src/reference/testimonios-imagenes-grandes.astro`
- `src/reference/testimonios-premium.astro`
- `src/reference/testimonios-super-premium.astro`
- `src/utils/langDetector.ts`
