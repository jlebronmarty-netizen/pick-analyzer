# Auditoría de liquidación NBA y certificación posterior

## Corte de producción

28 de noviembre de 2026 a las 3:35 p. m. PR. Lectura independiente de Supabase, con el mismo corte para admisiones y liquidaciones. Los registros son inscripciones a estrategias y pueden referirse a una misma oferta. El número de snapshots cuenta listas congeladas.

| Jornada PR | Snapshots | Inscripciones | DNP | Pendientes | Aciertos/fallos | Después del inicio |
|---|---:|---:|---:|---:|---:|---:|
| 27 nov | 2,104 | 2,002 | 16 | 1,986 | 0 | 0 |
| 28 nov | 1,436 | 1,298 | 0 | 1,298 | 0 | 0 |

El primer DNP corresponde a Dean Wade. Catorce inscripciones de Wade y dos de Kyrie Irving tienen valor liquidado nulo. El box archivado acredita cero minutos. En las seis metodologías el número de decisiones y unidades liquidadas es cero. Accuracy y ROI carecen de denominador en las posiciones 1–10 y en los Top 1/3/5/7/10. Ninguna inscripción tiene un original de Pick congelado con el que formar un par. [Acta #412](https://github.com/jlebronmarty-netizen/pick-analyzer/pull/412).

## Trazabilidad y bloqueos

El cruce por quote_id en nba_market_quotes_v1 acreditó las 3,300 coincidencias de partido, jugador, mercado, lado, línea y precio. La hora capturada de las 3,300 coincide con la recepción del proveedor anterior a la inscripción. Todas son FanDuel según BALLDONTLIE, con regional_price_verified=false, ot=NOT_VERIFIED y líneas fraccionarias. En las 1,986 pendientes del día 27 hay 1,053 cuotas distintas. Over representa 1,074 inscripciones y Under 912. Los 172 sobres del corte inspeccionado conservan el original. Las 1,040 correspondencias distintas entre sobre y registro original tenían deeplinks nulo. El proveedor identifica al jugador con su propio ID. El registro original contiene partido, jugador, tipo de prop, mercado, línea, precio por lado, operador y hora. Carece de un identificador verificable de la oferta en PR.

buildResearchPropEnvelopes en goat-research-capture-core.mjs conserva las filas originales y marca expresamente la jurisdicción y la prórroga como desconocidas. El lector sheet-lab/build.mjs convierte el período de partido completo en FT sin inferir OT. prepareSnapshots copia la regla del recibo y frontSnapshots conserva la advertencia de la proyección. La rama de tarjetas verificadas requiere su propia calidad de entrada. El bloqueo del día 27 se reproduce en las seis metodologías inscritas. settleContract comprueba DNP y recibos de anulación independientemente de la regla de OT. Para un jugador que participó exige contrato comparable y estadística verificada. comparableOriginal también exige coincidencia contractual. El nombre del libro y el horario del partido no aportan la jurisdicción.

| Mercado y período | Frecuencia | Condiciones | Brecha | Brecha % | Proy. L5 | Proy. L10 | Pendientes |
|---|---:|---:|---:|---:|---:|---:|---:|
| Puntos FT | 33 | 65 | 52 | 25 | 34 | 35 | 244 |
| Puntos Q1 | 21 | 0 | 1 | 22 | 0 | 0 | 44 |
| Rebotes FT | 50 | 61 | 37 | 43 | 37 | 38 | 266 |
| Asistencias FT | 41 | 56 | 41 | 52 | 41 | 38 | 269 |
| Triples FT | 44 | 53 | 40 | 54 | 30 | 33 | 254 |
| PRA FT | 59 | 63 | 78 | 48 | 0 | 0 | 248 |
| PR FT | 58 | 60 | 67 | 46 | 0 | 0 | 231 |
| PA FT | 61 | 55 | 68 | 51 | 0 | 0 | 235 |
| RA FT | 52 | 64 | 40 | 39 | 0 | 0 | 195 |

Se ejecutaron latestArchivedFinal, verifiedArchivedPlayerFinal y reconcilePeriods sobre los campos archivados al corte. La verificación comprueba el partido, equipo, jugador, minutos, sumas del marcador, componentes solicitados y, en Q1, el cierre y la participación en ese período. Se contó disponibilidad de la estadística antes de comparar cualquier valor con la línea.

| Estado adicional de las 1,986 pendientes | Inscripciones |
|---|---:|
| Estadística FT verificada | 1,494 |
| Puntos Q1 conciliados | 19 |
| Box de jugador ausente | 460 |
| Box disponible, falta PBP para Q1 | 13 |

Faltan los boxes de 21718198 (204), 21718202 (82) y 21718203 (174). El PBP falta también para seis inscripciones de 21718200 y siete de 21718201. En los ocho partidos con box disponible los identificadores y componentes necesarios de FT pasaron el verificador. El total con evidencia deportiva suficiente es 1,513. **Recuperables contractual y estadísticamente al corte: cero.** Las 3,284 pendientes de ambas jornadas permanecen abiertas. Los juegos futuros del 28 requieren sus propias actas finales.

## Reglas de Puerto Rico

La página oficial consultada el 28 indica vigencia desde el 30 de julio de 2026. La revisión interna del día 25 ya identificaba esa fecha. La Parte A limita el ámbito a la operación de Puerto Rico y explica cómo entran en vigor las revisiones. Falta una copia fechada o historial de versiones aplicable a la hora de cada oferta junto con el menú o ticket regional exacto. [Reglas oficiales](https://www.fanduel.com/fanduel-sportsbook-house-rules-pr) · [Revisión del 25](NBA_CHEAT_REVIEW_20261125.md).

| Familia | Evidencia necesaria para aplicar la regla |
|---|---|
| Puntos, rebotes, asistencias y triples FT | La sección de rendimiento individual incluye OT y exige haber pisado la cancha. Cotejar el nombre exacto del mercado y sus excepciones con la oferta PR. |
| PRA, PR, PA y RA | Confirmar todos los componentes, período y reglas del combinado en el menú PR. Conciliar cada componente del mismo jugador y partido. |
| Hitos N+ | Conservar el umbral inclusivo y su cuota propia. La comparación con Over N−0.5 necesita una estadística entera, igual período, jugador, participación, OT y anulaciones. El precio de un contrato no se traslada al otro. El hito por cuarto tiene disposición especial. |
| 1H y 2H | La primera mitad comprende Q1–Q2. Para los mercados de segunda mitad descritos en las reglas NBA cuentan las prórrogas. Verificar familia y finalización de la mitad. |
| Q1–Q4 | Los cuartos excluyen OT. Puntos de Q1 exige participación en Q1. Los minutos positivos del juego completo por sí solos no acreditan el cuarto. |
| Sólo OT | Por defecto los mercados específicos de OT se refieren a la primera prórroga, con excepciones explícitas. El segmento OT del archivo agrega todas las prórrogas. Impedir esa equivalencia automática. |
| DNP, empate y anulación | DNP de rendimiento individual se anula con participación cero acreditada. Verificar regla específica de empate si el umbral permite igualdad. Las 3,300 líneas auditadas son fraccionarias. En suspensión, aplazamiento o cambio de sede aplicar las condiciones específicas NBA, hora local, duración y excepciones por resultado ya determinado. |

## Registro aditivo y control de sesgo

research/nba-sheet-certification/review.sql es un laboratorio fuera de supabase/migrations. Congela el lote completo de cuotas archivadas en un intervalo predefinido con reloj de PostgreSQL. Incluye ofertas que nunca llegaron al ranking. La consulta que selecciona el lote sólo lee cuotas. Cada prueba regional requiere digests del recibo, oferta regional y reglas, referencias recuperables, cláusula, vigencia, firmante y auditoría de sesión. Una sola vinculación documental sirve a todas las inscripciones exactamente coincidentes. La vista coteja identidad, mercado, período, lado, cuota, línea, partido y hora originales. Las tablas son de sólo adición con RLS y sin acceso a los roles de la aplicación.

El revisor documental debe trabajar con el lote completo y sin columnas de resultado; conservar también el manifiesto de ofertas sin prueba y sus motivos. Confirmar fuera de la base los bytes, la autenticidad y la procedencia de cada referencia. Un hash por sí solo no demuestra jurisdicción. La firma comprueba que el digest del sobre coincide con el archivado en Pick. La vigencia declarada de la oferta regional debe cubrir la captura. El adaptador exige evidencia de finalización bajo las condiciones originales o una anulación específica para ese recibo. La SQL de laboratorio no descarga documentos, concede permisos al revisor ni conecta un escritor al cron. Para producción falta entregar el importador restringido, verificar los documentos originales y definir revocaciones por anexos auditables si surgieran pruebas contradictorias. Ante contradicción suspender la familia hasta nueva revisión.

- CERTIFIED_AT_ENTRY exige evidencia registrada antes o a la hora de inscripción.
- EXPERIMENTAL_PENDING conserva la observación y el motivo pendiente. EXPERIMENTAL_LATER_DOCUMENTED conserva su origen experimental incluso tras una certificación válida.
- Los hitos descriptivos sin contrato comparable permanecen fuera de la inscripción. El recibo de captura propuesto cuenta esas referencias y las cuotas inscritas por motivo, sin alterar el contenido ni el hash del ranking. Hasta integrar un registro validado, el diagnóstico considera experimentales las cuotas sin vínculo regional.

El adaptador de laboratorio invoca settleContract con la evidencia temporal aplicable a una única inscripción. Conserva los datos congelados y sólo calcula un resultado de revisión. Antes de habilitar un escritor real, cada cohorte necesita su propio espacio de liquidación e informes, clave única por inscripción y versión de política, reintentos idempotentes y auditoría del origen documental. Un original de Pick inexistente al corte continúa sin par. No reconstruir retrospectivamente ese lado.

## Revisión y publicación

La regresión aislada cubre ambos lados, combinaciones, ceros, nulos, negativos, identidades, períodos, DNP, pushes, anulaciones, reintentos y unidades. Se comprobó un vínculo posterior, otro disponible antes del registro y el rechazo de una cuota distinta sobre PostgreSQL 17.12. Los controles comprueban reloj, ACL, deduplicación, inmutabilidad, posiciones 1–10, Tops acumulados y comparación independiente de Pick. Los fixtures de laboratorio están separados de la contabilidad real.

1. Revisar por separado la interfaz de #417 y esta propuesta NBA. Publicar la interfaz descriptiva únicamente tras autorización, con controles y Preview del SHA elegido. Las comprobaciones de jornadas y tiempos están en el PR #417.
2. Mantener el monitor NBA y la recopilación actual. Tras aprobación del diagnóstico, cotejar los motivos en el siguiente tick natural. No ejecutar el cron manualmente.
3. Antes de proponer una migración, presentar un primer vínculo regional reproducible y una corrida completa ciega. Comparar las cohortes y los informes contra el libro original, incluido cada pendiente y DNP. Documentar excepciones, permisos efectivos, reversión y aprobación separada.
4. Si falla la comprobación, retirar el diagnóstico o desconectar la lectura adicional. Preservar inscripciones, posiciones y registros de auditoría. Los trackers NHL y NCAAB permanecen apagados.

## Evaluación estadística independiente

El piloto del [PR #420](https://github.com/jlebronmarty-netizen/pick-analyzer/pull/420) conserva las 2,002 inscripciones del 27 y evalúa 1,513 con evidencia deportiva al corte. Su política quedó fijada antes del cruce. El experimento registra profit y ROI hipotéticos por estrategia y muestra ambas convenciones de prórroga. El libro certificado conserva cero decisiones y 16 DNP. En la búsqueda adicional, los eventos NBA conciliados de la jornada tenían cero filas enlazadas en sport_player_stats y sport_game_stats. Los archivos GOAT y el almacenamiento privado consultados tampoco aportaron los tres boxes y dos registros completos de PBP que faltan. Si llega evidencia, emitir un corte nuevo y conservar el original.
