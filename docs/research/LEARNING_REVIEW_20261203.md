# Revisión de aprendizaje | 3 diciembre 2026

Supabase Pick Analyzer, alrededor de 9:15 a. m. PR. Corte descriptivo de motores con resultados disponibles. Amarillo indica trabajo de validación. Ninguna promoción. Los denominadores cambian entre deportes y versiones. Una tasa alta por sí sola no acredita ventaja ni ROI.

|Deporte|Evidencia|Siguiente prueba|
|---|---|---|
|🟡 NCAAF|PPG V1 ganador 143/211, siete disputas y diez pendientes. Con confianza ≥65%, 68/86 contra local listado 53/86. Resto 75/125.|Prioridad 1. Fijar umbral y separar sedes neutrales. Ridge semanal tiene un perfil y solo uno de diez juegos con al menos tres resúmenes por equipo.|
|🟡 NHL|DRatings 114/200 contra local 92. En 120 comunes prepartido, mayor proyección de goles del challenger 72 contra DRatings 65. Acuerdos 42/67. Desacuerdos 30 contra 23. Investigación temprana aparte, 45 pares distintos.|Prioridad 2. Medir los desacuerdos nuevos. La proyección es una aproximación al lado ganador.|
|🟡 [Tenis de mesa](TT_LEARNING_20261203.md)|Pick 38/54 con brecha ≥10 contra 48/99 fuera. Siempre impar supera al modelo de paridad.|Prioridad 3. Probar selectividad prospectiva y completar finales.|
|🟡 NCAAB|PRESEASON_V1 949/1,306 contra local 924. Confianza ≥65% 208/219 contra 205/219, cobertura 16.8%. Recalibración en 91 juegos comunes mejora Brier 0.22765 a 0.22729 y empeora MAE de margen 12.41 a 12.86 sin cambiar ganador.|Separar localía y calibración. Ventaja de solo tres aciertos.|
|🟡 NBA|GOAT ML V1 33/49 y V1.1 23/39 sin emparejar. Decision V2 192/440 en 88 juegos, aciertos Q1/Q2/Q3/Q4/H1 de 37/39/37/44/35.|Conciliar accuracy por forecast_id y comparar GOAT en mismos juegos. Evitar invertir automáticamente.|
|🟡 NFL|29/41 prepartido contra siempre A 18 y B 23. Confianza ≥65% 5/5.|Ampliar muestra.|
|🟡 Fútbol|1X2 15/31. Total 2.5 acertó 19/31, igual que siempre Over. Once pendientes por mercado.|Comparar por liga y referencia.|
|🟡 UFC|Elo V1 y V2 10/16 cada uno en las mismas peleas.|Registrar desacuerdos.|
|🟡 MLB|Tracker ML del 16 al 27 sep, 162 juegos, siete selecciones, dos ganadas, tres perdidas y dos fuera de W/L.|Completar seguimiento prospectivo.|

Corte exploratorio del 20 nov UTC. Antes y desde esa fecha NCAAF filtrado logró 37/49 y 31/37 frente a 26 y 27 locales. NCAAB logró 149/156 y 59/63 frente a 148 y 57. Son subdivisiones retrospectivas. Reservar partidos nuevos, congelar criterios y comparar sobre idénticos eventos liquidados. Publicar cobertura, abstenciones, disputas y pendientes. Agrupar incertidumbre por juego o jornada. Ninguna prueba nueva fue activada.

## Trazabilidad

model_learning_candidates_v1 contiene cinco entradas. NBA tiene una hipótesis sobre lesiones. MLB, NHL, NCAAF y NCAAB tienen pruebas de recalibración. Las tres primeras no superaron ambas validaciones y NCAAB quedó en el borde del rango probado. Filas de diagnósticos causales HYPOTHESIS_ONLY al corte, NBA 184, NHL 200, NCAAB 990, NCAAF 328, TT 66, fútbol 62, UFC 32 y MLB 0. NFL se revisó aparte. Estas filas no miden juegos únicos ni reentrenamiento.

Fuentes complementarias por deporte, PPG V1, nhl_challenger_shadow_v1, ncaab_daily_predictions_v1 (FORECAST previo al inicio, FINAL por evento y equipos), GOAT y judgments V2 deduplicados por forecast_id sin resultados contradictorios, free_sports_forecasts_v1, edge_lab_forecasts_v1, ufc_free_predictions_v1 y mlb_ml_forward_tracker_summary_v1. Revisión de motores representativos, sin certificar todas las variantes ni modificar producción.
