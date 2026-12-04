# Tenis de mesa | Aprendizaje y liquidación

3 dic 2026, alrededor de 9:15 a. m. PR. [Comparación entre deportes](LEARNING_REVIEW_20261203.md). Investigación, sin promoción.

## Qué probar

Mantener el lado de Pick y abstenerse cuando la diferencia absoluta del índice sea inferior a 10 puntos o falte muestra en cualquiera de los dos jugadores. Es una hipótesis para medir en paralelo. El índice incluye al propio Pick y no es una probabilidad calibrada.

Reconstrucción histórica con resultados anteriores capturados antes de emitir cada pronóstico. Reglas elegidas mirando la muestra. Los jugadores se repiten.

|Cruces comparables|Índice acertó|Pick acertó|
|---|---:|---:|
|Todos|86/153|86/153|
|Brecha ≥10|37/54|38/54|
|Brecha <10|49/99|48/99|
|Brecha ≥10 y acuerdo|37/53|37/53|

Con brecha ≥5 el índice logró 60/100. Con ≥10 se conserva 35.3% de los comparables. Exigir acuerdo eliminó el único desacuerdo, ganado por Pick. Congelar versión, hora, componentes y abstenciones antes del inicio. Evaluar los siguientes 100 elegibles sin ajustar el umbral, registrar cobertura sobre todos y comparables, aciertos dentro y fuera, incertidumbre por jornada y concentración por jugador. Comparar también la confianza de Pick ≥65% por separado y en intersección. Sin cuotas, priorizar accuracy. Esta prueba queda propuesta.

## Índice por jugador al 2 de diciembre

35% victorias, 30% proporción de sets ganados, 20% victorias como favorito de Pick y 15% últimas diez victorias como proporción de los últimos diez partidos disponibles. Suavizar cada proporción p con (np+5)/(n+10). Usar partidos como n incluso para sets, apariciones como favorito para ese componente y hasta diez para forma. Sin componente usar 0.5, sin finales dejar vacío. Exigir 20 finales y cinco apariciones como favorito por jugador. De 167 jugadores, 166 con índice y 67 elegibles.

|Jugador|Índice|Victorias|Sets G–P|Favorito|Recientes|
|---|---:|---:|---:|---:|---:|
|Slawinski|70.7|43/53|138–65|26/30|7/10|
|Paszkiewicz|70.1|31/38|99–51|21/24|8/10|
|Folwarski|68.2|19/23|61–28|5/5|9/10|
|Dosz|66.6|35/43|116–63|15/20|6/10|
|Jakub Nadolny|65.3|15/20|53–28|9/11|9/10|

Corrección de Nadolny, 65.4% de sets. Jadczyk lideraba por volumen con 75/128 y ninguna aparición como favorito. Para H2H usar solo cruces conocidos previamente, indicando fecha, marcador, sets y muestra.

## Conciliación histórica

Excel de TT Elite Series del 4 nov al 2 dic. De 2,499 eventos, 1,923 tenían final. Entre 576 sin vínculo había 520 abstenciones y 56 pronósticos. Se recuperaron en Excel 484 por horario e identidad (473 PongData, 11 JinxBets, variantes Hetnar, Sulkowski y Kesik/Kesic). Quedaron 92 (28 futuros, 34 horarios incompatibles, 6 ambiguos, 24 sin marcador verificable). De 2,407 finales hubo 766 a tres sets, 899 a cuatro y 742 a cinco. Impar 1,508. Distinguir paridad de sets y suma de puntos. No sumar esta recuperación al historial manual previo de 402 PongData y 22 SportsAPI ni asumir disponibilidad prepartido.

## Producción

SportsAPI ACTIVE como respaldo de PulseScore pendiente. Cruce único ±5 minutos, identidad compatible, ganador decisivo al mejor de cinco y puntos completos para totales. Revisar conflictos. Validación de ganador y sets 746/746 (391 PulseScore, 355 PongData), puntos 745/745 disponibles.

Primer ciclo natural tras dpl_2EsHrcXvHNwvenW4n9zZBqQKkSgK, 2 dic 16:40:43–16:41:03 PR, 099b4052-07a7-49e5-b4af-87ea13eff42e. PARTIAL por pendientes, sin errores ni ambigüedades reportadas. SportsAPI liquidó 36 partidos y 108 contratos (ganador 20–16, paridad 22–14, 36 totales numéricos). PulseScore archivó 19 y liquidó cero. Consulta por evento entonces 39 pendientes (22 futuros, 3 recientes, 14 mayores de 24 h). Evitar interpretar el contador 48 como partidos únicos.

Al corte del 3 dic, edge_lab_multi_forecasts_v1 y edge_lab_multi_outcomes_v1 por forecast_id, excluyendo ABSTAIN. Por mercado 1,236 contratos, 1,167 liquidados y 69 pendientes (54 futuros, uno de menos de 24 h y 14 antiguos). Ganador 624–543 (53.47%). Confianza ≥65% acertó 86/134 con 12 pendientes, incluye observaciones del corte previo. Paridad 737/1,167 frente a siempre impar 745/1,167. Total de puntos MAE 14.02. Diagnósticos TT solo 66 filas. Revisar cobertura, paginación y los 14 antiguos. Conservar finales también para abstenciones con hora de disponibilidad, procedencia y deduplicación.
