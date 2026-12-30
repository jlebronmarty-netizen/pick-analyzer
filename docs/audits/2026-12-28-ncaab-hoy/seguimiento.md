# Piloto privado Hoy · 28 de diciembre de 2026

## Estado
Diseño en revisión privada. Sin publicación en producción ni activación de predicciones oficiales. Ruta /piloto/hoy. La jornada histórica de referencia es el 12 de diciembre, hora PR. Los ejemplos son resultados del filtro calculados retrospectivamente sobre pronósticos archivados.

## Auditoría de ganador NCAAB
Reconciliación con reconcileNcaab, las predicciones diarias y los finales del archivo. PRESEASON V1 contiene 1,816 eventos distintos, con 1,816 registros anteriores al inicio programado. 1,267 aciertos, 500 fallos, 41 sin final y ocho en revisión. El modelo eligió correctamente en el 71.70% de los 1,767 decididos; el equipo designado local ganó en 1,230 (69.61%). En los 381 desacuerdos, el modelo acertó 209 y perdió 172. Brier del modelo en esos 1,767: 0.2072. FREE SCORE V1.1: cero emisiones identificadas en este registro. El challenger de calibración lateral es un experimento separado. El archivo sports_odds_snapshots no devolvió precios con coincidencia exacta de evento anteriores a la emisión. Cuotas, referencia de mercado y ROI quedan pendientes.

## Regla candidata NCAAB_ML_75_V1
Versión inicial propuesta el 28 de diciembre, antes de cualquier nueva jornada prospectiva del piloto. Usar solamente la selección archivada PRESEASON V1 para ganador con registro estrictamente anterior al inicio, probabilidad del lado seleccionado >= 0.75 y <= 1. Un evento por versión. Si falta una condición, pasar. No aplicar resultados o marcadores al filtro. No optimizar el umbral sobre estos 36 resultados. Cobertura del filtro: 36/1,816 pronósticos (1.98%), no una estimación sobre toda la cartelera NCAA. Los 36 tuvieron resultado final, los 36 acertaron y los 36 correspondieron al equipo designado local, que también acertó en todos. Brier del modelo en estos 36: 0.0448. Este subconjunto no acredita valor incremental ni rentabilidad.

## Operación y siguiente control
La última ejecución registrada del proceso fue ACCESS_DENIED el 13 de diciembre. La última jornada PR con pronósticos almacenados fue el 14 de diciembre. Para el 28 de diciembre se comprobaron cero pronósticos en ese archivo. Verificar acceso legítimo a la fuente antes de reanudar la captura. No intervenir el cron desde el piloto. Antes de medir rendimiento prospectivo de la regla, registrar sus selecciones y abstenciones por jornada de forma inmutable, verificar identidad y momento prepartido y observar el cierre del primer ciclo natural. Auditar contra favorito con precio capturado en cohortes idénticas cuando esté disponible. Pendiente aprobación visual para integrar la portada.


## Revisión operativa y registro prospectivo · 28 de diciembre
El ciclo del 13 de diciembre a las 12:00 p. m. PR terminó con ACCESS_DENIED tras una llamada. El recibo no distingue HTTP 401 de 403. Vercel registró el cron el 28 de diciembre a las 12:00 p. m. PR con BLOCKED_ACCESS_DENIED_REVIEW, contexto completado con tres llamadas y cero filas nuevas de calibración. El cron conserva cuatro horarios diarios. La carga principal requiere revisar el incidente NCAAB:1996864. La consulta pública de comprobación no devolvió un marcador verificable. La reanudación sigue pendiente de confirmar el acceso de la fuente para producción.

PR en revisión. Al desplegarse, cada pronóstico nuevo guardará en su registro inmutable la decisión del filtro, su versión y hora. El recibo conserva ambas cuotas DraftKings cuando el mismo evento prepartido trae un par numérico completo, observado a más tardar al emitir el pronóstico. La fecha corresponde a la observación, no a la última actualización de la casa. El archivo previo sigue separado. Revisión de cuerpos de origen: 48 eventos históricos enlazados con un par de cuotas DraftKings en el campo close observado antes de la emisión, cero de ellos entre las 36 selecciones. El primer ciclo prospectivo y el ROI siguen pendientes.


## Verificación de la cartelera desde producción

[PR operativo #441](https://github.com/jlebronmarty-netizen/pick-analyzer/pull/441). El ciclo natural puede comprobar una vez el incidente NCAAB:1996864 y conservar el resultado en `ncaab_daily_runs_v1`, ID `NCAAB_CALENDAR_REVIEW:NCAAB:1996864`. Un registro CALENDAR_VERIFIED permite el siguiente ciclo habitual. Un rechazo, una respuesta sin partidos válidos o una interrupción mantiene la pausa. Verificar por separado la captura, el pronóstico anterior al inicio y el recibo del piloto. El último requiere que la versión del piloto esté integrada.


El 28 de diciembre a las 18:00:16 PR, Supabase registró CALENDAR_VERIFIED con HTTP 200, 36 partidos y una consulta. A las 18:04 PR había cero pronósticos nuevos desde la prueba. Verificar la carga ordinaria del 29 de diciembre a las 00:00 PR y la hora de emisión respecto al inicio.


## Registro prospectivo antes del ciclo de medianoche

El [PR #442](https://github.com/jlebronmarty-netizen/pick-analyzer/pull/442) integró en main la escritura del recibo del 75% con cada pronóstico nuevo de PRESEASON V1. En la comprobación local de 1,816 pronósticos históricos hubo 36 selecciones y 1,780 pases. A las 20:02 PR del 28 de diciembre había cero emisiones nuevas desde la verificación de la cartelera. Pendiente confirmar el ciclo natural del 29 de diciembre, el número de eventos distintos y los recibos con selección, pase y cuota.


## Primeros resultados prospectivos · 30 de diciembre, 4:50 p. m. PR

Siete ciclos naturales PASS desde la reanudación. Primer ciclo a medianoche del 29: 98 pronósticos. El de medianoche del 30 añadió 40. Total de 138 partidos distintos, todos registrados antes del inicio y con recibo NCAAB_ML_75_V1. Tres selecciones y 135 pases. Baylor 112–49 Mississippi Valley State, Vanderbilt 106–71 Alcorn State e Iowa State 97–41 New Hampshire. Los tres seleccionados fueron locales y ganaron. Hubo cuota en 44 de los 138 recibos y en cero de los tres seleccionados. Rentabilidad pendiente. Mantener el umbral y la cohorte prospectiva separados del archivo histórico.
