# NHL Cheat Sheets · inventario y roadmap condicionado

**4 dic 2026 · NHL Cheat Sheets · PR #433 (borrador, no publicado).** Signos explícitos de puck line en coincidencias; comparación descriptiva por mercado con L5/L10 y hasta diez H2H, mismo universo de partidos, cuotas Circa archivadas con corte/expiración y referencias sin cuota fuera del ranking. Marcador final incluido OT/SO; no es certificación contractual ni predicción. Sin nuevos proveedores, migraciones, escritores, cron o tracker. Auditoría inicial: 225/225 pruebas NHL en `d895b710`; se añadieron regresiones de timestamps numéricos/ISO, signos, cobertura H2H y marcadores ausentes. Pendiente verificar el commit final, build y vista previa protegida antes de autorización de publicación.

**27 nov 2026 · Publicación.** [NHL descriptivo en producción y comprobaciones](NHL_CHEAT_SHEETS_RELEASE.md) · [Inventario y plan NCAAB](NCAAB_CHEAT_SHEETS_ROADMAP.md).

**27 nov 2026 · NHL.** [Fase descriptiva en revisión, fuentes archivadas y cotejo con V13](NHL_CHEAT_SHEETS_PHASE_1.md). La autorización de Preview permite avanzar mientras continúa el seguimiento prospectivo de NBA.

Auditoría de solo lectura del 25 de noviembre de 2026, Puerto Rico. Los conteos son del archivo de Pick al consultar. Una captura es una observación de una fuente; varios precios del mismo evento no aumentan la muestra de partidos. Este documento propone trabajo futuro. No introduce colectores, migraciones, rutas, cambios de modelo ni operaciones sobre Sites.

## Cierre operativo de NBA

La publicación #408 está en main y el acta de producción #410 se fusionó en `040c194ee252c51c65d394bc0c53bbd7064ec2a7`. Vercel registró una ejecución natural a las 23:30:32 PR del 25 de noviembre, request fg4dg-1795663825792-b607478655a9, con NBA_SHEET_TICK OK, 0 contratos intentados, 0 partidos pendientes y 0 llamadas adicionales del tracker. La lectura posterior de Supabase mostró 0 snapshots, 0 inscripciones y 0 liquidaciones. Permanecen por acreditar el segundo tick, la primera captura con contratos elegibles y la primera liquidación real. El monitor horario sigue los despliegues activos del proyecto, compara el corte con el inicio y contrasta resultado, unidades, posición y pares. Entregar el plan de arranque una vez cumplidos los tres hitos.

### Temporada NBA anterior

- El índice GOAT y las filas individuales conciliadas sólo devolvieron temporada 2026. El índice tiene 455 recibos en 263 juegos y la tabla individual 7,792 filas en 263 juegos. En nba_matchup_observations_v3 las fechas observadas fueron 8–24 de noviembre de 2026; cero filas de 2025–26. El box individual en nba_game_context_v2 no aportó temporada 2025. El ZIP V13 contiene 108 juegos NBA del 8 al 23 de noviembre de 2026 según fecha PR.
- La etiqueta 2025-26 en sport_events aparece en 41 eventos programados sin marcador, fechados entre octubre y diciembre **de 2026**. La búsqueda adicional por fecha real de juego entre octubre de 2025 y junio de 2026 sí encontró 316 filas individuales en nueve eventos del 27-dic-2025 UTC. Los nueve tienen trial=true, scrambled=true y production_eligible=false. Las filas anteriores de 2024-25 pertenecen a una cohorte distinta. Ningún conjunto inspeccionado justifica elevar la cobertura productiva de H2H individual o defensa para la temporada anterior.
- Para incorporar evidencia futura exigir juego y jugador identificados, equipo/rival en ese partido, fase y temporada, recibo original con corte y marcador/box conciliados. Para defensa exigir además atacante, defensor, tiempo observado positivo y juego único; un oponente posicional no identifica al defensor. Publicar temporada actual y anterior por separado, cada una con n y fecha, manteniendo los mínimos vigentes. Hasta entonces los hitos y las alternativas sin equivalencia documentada siguen fuera de rankings y liquidaciones.

## Inventario NHL

| Área | Evidencia existente en Pick | Uso posible y validación pendiente |
|---|---|---|
| Moneyline | nhl_free_quote_observations_v1: 4,542 observaciones Circa en 133 eventos con captura y registro anteriores al inicio. nhl_free_source_v1 conserva el recibo. | Mostrar libro, lado, precio, hora y evento. Comprobar identidad, contrato full-game/OT/SO y reglas antes de ROI. Circa no acredita oferta FanDuel PR. |
| Puck line y total | nhl_free_runs_v1.detail.marketQuoteObservations: 2,526 observaciones prepartido por mercado, 73 juegos por mercado, 0 con marketRulesCertified=true. Hay handicaps firmados y precios, y totales con línea exacta y ambos lados. | Reutilizar el lector existente de mercados Circa. Mantener como descriptivos hasta demostrar reglamento, push y alcance OT/SO al nivel de contrato. |
| Períodos | nhl_game_context_v2 contiene 153 eventos con PBP y 153 con box. El payload manual expone por período goles, tiros y denominadores separados. | Separar P1/P2/P3, OT y shootout. Conciliar goles y tiros por equipo y jugador; exponer n por métrica. Una serie observada no acredita una línea apostable de período. |
| L5/L10, temporada y H2H | Dataset equipo–partido del informe #399; nhl_free_source_v1 con calendarios y detalle; nhl_manual_feature_snapshots_v1 conserva L10 con IDs esperados y marca de secuencia. | Derivar L5 de cinco partidos únicos y L10 de diez, anteriores al corte y conciliados contra calendario. H2H por IDs de ambos equipos, temporada/fase y sede; mostrar fecha y n. Distinguir marcador final con shootout de goles realmente anotados. |
| Porteros y disponibilidad | 9 snapshots ESPN de probables; ninguno marcado como titular confirmado. nhl_matchup_observations_v3 tiene cruces tirador–portero en 136 eventos. El payload manual conserva el estado reportado y la muestra reciente del portero. | Guardar probable, confirmado, conflicto o desconocido con hora y fuente. Validar IDs ESPN/NHL y participación efectiva. No usar el portero del box final como dato prepartido. Lesiones de patinadores y cobertura de suplentes requieren fuente prepartido específica; un roster no acredita disponibilidad. |
| Power Play y Penalty Kill | 11 snapshots en nhl_special_teams_asof_v1. El payload manual incluye PP%, PK%, juegos jugados, hora del archivo y concordancia con el GP de clasificación. | Exigir cobertura de ambos equipos y temporada, escala correcta y hora disponible antes del corte. Si falta el corte válido, mostrar sin evidencia. |
| Props individuales | Box y PBP aportan tiros, goles y atajadas observados; #399 documenta normalización de patinadores, porteros y tiros de portero. No se identificó archivo que demostrara línea + precio + jugador + reglas de un prop elegible. | Fichas descriptivas primero. Requerir recibo de la casa y reglas OT/SO, portero titular, DNP, push/void y estadística final individual antes de ranking o liquidación. |
| Descanso y back-to-back | Calendario archivado y payload manual con last_game_date, days_off, back_to_back y verified. | Verificar último partido disputado, zona de jornada, posposiciones y cobertura hasta el corte. No confundir días libres del equipo con descanso individual del portero. |

### Dependencias del Site privado

El paquete de transición V13 identifica src/input-adapter.mjs, src/manual-dataset.mjs, src/analysis-dashboard.mjs, maintenance/queries.json y maintenance/feature_sql.py. El Site aún produce la secuencia de calendario y sus controles de completitud, standings reconstruidos o de semilla, la comparativa completa por sede y período, integración de porteros/lesiones, explicaciones y motivos del Dashboard. R2 conserva archivos y recibos; el tracker personal usa D1, notas y selecciones manuales. Pick ya tiene el receptor NHL_MANUAL_FEATURES_V1 y API /api/nhl/manual-features. Se observaron 18 snapshots para 11 eventos. La presencia del payload en Supabase demuestra recepción y no independencia del productor.

Sustituir esa dependencia por etapas: cotejar hashes y contratos del productor de Site con las fuentes ya archivadas en Pick; generar en entorno aislado el mismo evento/corte con la misma secuencia, nulos, IDs y denominadores; documentar discrepancias; comparar prospectivamente varios días con ambas salidas. Los datos personales y las automatizaciones del Site siguen fuera del alcance. La retirada del productor necesita aprobación independiente.

## Frontera con investigación predictiva

#399 está fusionado y aporta la base de auditoría reutilizable. Al revisar, #402 (evaluación emparejada de inputs manuales) y #372 (reglamentario y OT/SO V8) seguían abiertos. El equipo predictivo conserva sus modelos, calibración, cohortes, congelaciones SHADOW y decisión de promoción. Cheat Sheets puede leer resultados versionados al corte y utilizar las utilidades ya integradas en main. Un cambio pendiente de esos PR se incorpora sólo tras su integración y revisión de contrato. Registrar solicitudes de cobertura como requisitos de lectura en este documento. Ningún cambio a cron, motores o ensayos paralelos.

## Reutilización y plan tras el cierre NBA

1. **Presentación privada.** Reutilizar tarjeta, barras accesibles, filtros, estados vacíos y estilos de src/components/cheat-sheets. Etiquetar períodos, porteros, sede y OT/SO con vocabulario NHL. Validar escritorio y móvil.
2. **Adaptador descriptivo NHL.** Reutilizar el patrón de ventanas, denominadores, trazabilidad y corte prepartido; consumir los lectores de NHL. Comprobar en fechas archivadas identidad, orden L5/L10, H2H escaso, descanso, PP/PK y cambios de portero. Publicar disponibilidad separada por mercado.
3. **Contratos.** Agregar al ranking sólo los mercados cuyo recibo y regla puedan validarse; mostrar línea, lado, libro, precio y hora. Las fórmulas NBA para PRA, minutos mínimos o prórroga no son transferibles al hockey.
4. **Tracker aislado NHL.** Reutilizar el diseño de primera inscripción por estrategia, posiciones originales, Top inclusivos, unidades por cuota, separación de metodología, muestras y pares equivalentes con Pick. Derivar la liquidación de componentes individuales aceptados por verificador. Los pendientes excluyen decisiones, stake y pares, y deben poder liquidarse en un reintento. No escribir en tablas NBA. Probar en PostgreSQL ACL efectivas y heredadas, SELECT sin delegación, security_invoker, RLS e inmutabilidad.
5. **Salida controlada.** Condiciones de inicio: dos ticks naturales NBA acreditados, primera captura prepartido elegible y primera liquidación real verificada; revisar este plan con el propietario. Condiciones de despliegue NHL: paridad descriptiva, reglas por mercado demostradas, pruebas de seguridad y autorización separada. Antes de retirar cualquier dependencia, acreditar captura y liquidación NHL autónomas.

Referencias: [auditoría NHL y datos normalizados](research/nhl-audit-2026-11-23/README.md), [contrato de inputs manuales](nhl-manual-features-v1.md), [fuente Circa](NHL_FREE_CIRCA_MAIN_MARKETS_20261115.md), [requisitos multideporte](CHEAT_SHEETS_MULTISPORT.md), [acta NBA](NBA_CHEAT_PRODUCTION_ACL_REVIEW.md).


**NHL · revisión privada del 27 de noviembre de 2026.** [Cobertura, condiciones por mercado, paridad V13 y laboratorio PostgreSQL de la segunda fase](NHL_CHEAT_SHEETS_PHASE_2.md).

**NHL · revisión de fase 3.** [Verificador final, auditoría contractual, comparación de lados opuestos, PostgreSQL aislado y lanzamiento escalonado](NHL_CHEAT_SHEETS_PHASE_3.md). Tracker pendiente de certificación.


## Jornadas y navegación · PR #417

El PR #417 incorpora la lectura del calendario NHL al corte de la jornada para la presentación de partidos. Ver [Jornadas multideporte](CHEAT_SHEETS_JORNADAS.md). NHL continúa en modo descriptivo.
