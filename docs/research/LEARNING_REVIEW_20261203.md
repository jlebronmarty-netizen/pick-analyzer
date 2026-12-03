# Revisión de aprendizaje | 3 diciembre 2026

Supabase Pick Analyzer, alrededor de 9:15 a. m. PR. Corte descriptivo de motores con resultados disponibles. Amarillo indica trabajo de validación. Ninguna promoción. Los denominadores cambian entre deportes y versiones. Una tasa alta por sí sola no acredita ventaja ni ROI.

|Deporte|Evidencia|Siguiente prueba|
|---|---|---|
|🟡 NCAAF|PPG V1 ganador 143/211, siete disputas y diez pendientes. Con confianza ≥65%, 68/86 contra local listado 53/86. Resto 75/125.|Prioridad 1. Fijar umbral y separar sedes neutrales. Ridge semanal tiene un perfil y solo uno de diez juegos con al menos tres resúmenes por equipo.|
|🟡 NHL|DRatings 114/200 contra local 92. En 120 comunes prepartido, mayor proyección de goles del challenger 72 contra DRatings 65. Acuerdos 42/67. Desacuerdos 30 contra 23. Investigación temprana aparte, 45 pares distintos.|Prioridad 2. Medir los desacuerdos nuevos. La proyección es una aproximación al lado ganador.|
|🟡 [Tenis de mesa](TT_LEARNING_20261203.md)|Pick 38/54 con brecha ≥10 contra 48/99 fuera. Siempre impar supera al modelo de paridad.|Prioridad 3. Probar selectividad prospectiva y completar finales.|
|🟡 NCAAB|PRESEASON_V1 949/1,306 contra local 924. Confianza ≥65% 208/219 contra 205/219, cobertura 16.8%. Recalibración en 91 juegos comunes mejora Brier 0.22765 a 0.22729 y empeora MAE de margen 12.41 a 12.86 sin cambiar ganador.|Separar localía y calibración. Ventaja de solo tres aciertos.|
|🟡 NBA|GOAT ML V1 33/49 y V1.1 23/39 sin emparejar. Decision V2 dirección 246/440. Siempre Over 192/440 en 88 juegos, aciertos Over Q1/Q2/Q3/Q4/H1 de 37/39/37/44/35.|Conciliar accuracy por forecast_id y comparar GOAT en mismos juegos. Evitar invertir automáticamente.|
|🟡 NFL|29/41 prepartido contra siempre A 18 y B 23. Confianza ≥65% 5/5.|Ampliar muestra.|
|🟡 Fútbol|1X2 15/31. Total 2.5 acertó 19/31, igual que siempre Over. Once pendientes por mercado.|Comparar por liga y referencia.|
|🟡 UFC|Elo V1 y V2 10/16 cada uno en las mismas peleas.|Registrar desacuerdos.|
|🟡 MLB|Tracker ML del 16 al 27 sep, 162 juegos, siete selecciones, dos ganadas, tres perdidas y dos fuera de W/L.|Completar seguimiento prospectivo.|

Corte exploratorio del 20 nov UTC. Antes y desde esa fecha NCAAF filtrado logró 37/49 y 31/37 frente a 26 y 27 locales. NCAAB logró 149/156 y 59/63 frente a 148 y 57. Son subdivisiones retrospectivas. Reservar partidos nuevos, congelar criterios y comparar sobre idénticos eventos liquidados. Publicar cobertura, abstenciones, disputas y pendientes. Agrupar incertidumbre por juego o jornada. Ninguna prueba nueva fue activada.

## Trazabilidad

model_learning_candidates_v1 contiene cinco entradas. NBA tiene una hipótesis sobre lesiones. MLB, NHL, NCAAF y NCAAB tienen pruebas de recalibración. Las tres primeras no superaron ambas validaciones y NCAAB quedó en el borde del rango probado. Filas de diagnósticos causales HYPOTHESIS_ONLY al corte, NBA 184, NHL 200, NCAAB 990, NCAAF 328, TT 66, fútbol 62, UFC 32 y MLB 0. NFL se revisó aparte. Estas filas no miden juegos únicos ni reentrenamiento.

Fuentes complementarias por deporte, PPG V1, nhl_challenger_shadow_v1, ncaab_daily_predictions_v1 (FORECAST previo al inicio, FINAL por evento y equipos), GOAT y judgments V2 deduplicados por forecast_id sin resultados contradictorios, free_sports_forecasts_v1, edge_lab_forecasts_v1, ufc_free_predictions_v1 y mlb_ml_forward_tracker_summary_v1. Revisión de motores representativos, sin certificar todas las variantes ni modificar producción.


## Segunda revisión transversal · 3 diciembre

Corrección importante. Los 440 contratos NBA V2 están registrados como Over. Su liquidación mide cuántas veces salió Over. Para evaluar dirección reconstruimos Over cuando probability supera 0.5 y Under en caso contrario. Sin empates ni probabilidades exactamente 0.5. Deduplicamos judgments por forecast_id. Esto reproduce 88/185 (47.57%) frente a 82/185 contratos ganados en el reporte inicial. La coincidencia aritmética se verificó en datos. Falta comprobar la implementación del reporte. No equivale a selecciones ejecutadas.

|NBA|20–26 nov /37|27 nov–2 dic /51|Dirección /88|Siempre Under /88|
|---|---:|---:|---:|---:|
|Q1|14|33|47|51|
|Q2|18|30|48|49|
|Q3|18|25|43|51|
|Q4|17|35|52|44|
|H1|21|35|56|53|
|Total|88/185|158/255|246/440|248/440|

H1 y Q4 merecen seguimiento separado. El agregado queda dos aciertos debajo de siempre Under. Los cinco períodos por juego están relacionados. Separar en pantalla resultado del contrato, dirección y selecciones aprobadas. No imputar cuotas Under desde Over.

### Desglose de filtros

* NCAAF ≥65%. Local listado 49/63 y visitante 19/23. Bajo el umbral 44/75 y 31/50 respectivamente. La mejora aparece en ambos grupos. Los 15 aciertos adicionales frente a siempre local vienen de 19 contra 4 en visitantes. Verificar sede real y concentración por conferencia.
* NCAAB ≥65%. Local listado 205/216 y visitante 3/3. Siempre local 205/219. Solo tres decisiones diferentes. No atribuir el 95% al aprendizaje. Sede neutral pendiente de distinguir.
* NHL. De 53 desacuerdos, el challenger gana 30. Cuando escoge visitante gana 21/36 y cuando escoge local 9/17. Por fecha programada antes del 20 nov UTC 4/7 y desde entonces 26/46. Ventaja modesta. Se usa el mayor número de goles proyectado como aproximación.
* TT. Con brecha ≥10 y confianza ≥65% Pick logra 19/29. Con brecha ≥10 y confianza menor logra 19/25. Sin brecha suficiente, 6/9 y 42/90 respectivamente. Exigir confianza alta descarta 19 aciertos. Dentro de los 54, mejor forma L10 da 36/52 y el resto 2/2. Mayoría H2H favorable 17/24, empate o desfavorable 8/11, sin antecedentes 13/19. Noviembre 30/41 y diciembre hasta el día 2 8/13. Mantener la brecha sola como hipótesis. Forma ya integra el índice. Cruce por event_id con el historial reconstruido del informe TT.

### Protocolo propuesto

Mantener reglas fijas desde el próximo corte registrado antes del partido. En NCAAF separar visitantes ≥65%, en TT conservar brecha ≥10, en NHL medir desacuerdos, en NBA comparar H1 y Q4 individualmente contra ambas direcciones constantes. NCAAB requiere más visitantes. Revisar a 100 eventos nuevos elegibles por hipótesis como primer corte descriptivo. Guardar también descartes, pendientes, referencia y fecha disponible. Comparar diferencias emparejadas por jornada. Ningún segmento retrospectivo es validación independiente. Sin cambios de modelos ni automatizaciones.

### Consultas de reproducción en lectura

Las consultas reflejan la base al ejecutarlas. Para repetir el corte exacto se necesita la misma instantánea. La consulta TT aporta confianza para unir al historial descrito por separado.

```sql
select selection,probability>=.65 hi,count(*) n,sum((o.status='W')::int) w from edge_lab_multi_forecasts_v1 f join edge_lab_multi_outcomes_v1 o on f.id=o.forecast_id where sport='NCAAF' and market='MONEYLINE' and emitted_at<scheduled_at and o.status in ('W','L') group by 1,2;

select (p.body->>'home_win_probability')::numeric>=.65 home,count(*) n,sum(((o.body->>'home_score')::int>(o.body->>'away_score')::int)::int) hw from ncaab_daily_predictions_v1 p join ncaab_daily_outcomes_v1 o using(event_id) where p.created_at<p.scheduled_at and p.body->>'state'='FORECAST' and o.body->>'status'='FINAL' and p.body->>'home_id'=o.body->>'home_id' and p.body->>'away_id'=o.body->>'away_id' and abs((p.body->>'home_win_probability')::numeric-.5)>=.15 group by 1;

select scheduled_at>='2026-11-20' late, (projection->>'homeMargin')::numeric>0 home,count(*) n,sum((outcome='loss')::int) challenger_w from nhl_challenger_shadow_v1 join nhl_causal_diagnostics_v1 using(event_id) where frozen_at<scheduled_at and ((projection->>'homeMargin')::numeric>0)<>(selection=home_team) group by 1,2;

select f.record->>'side' side,f.record->>'gameDay'>='2026-11-20' late,count(distinct f.id)n,count(distinct f.id) filter(where j.record->>'result'='win') w from nba_v2_shadow.forecasts f join nba_v2_shadow.judgments j on j.forecast_id=f.id group by 1,2;

select event_id,probability from edge_lab_multi_forecasts_v1 where sport='TT' and market='MONEYLINE' and selection in ('A','B') order by scheduled_at;

with x as (select distinct f.id,f.record->>'period' p,j.record->>'result' r,(f.record->>'probability')::numeric v,f.record->>'gameDay'>='2026-11-27' late from nba_v2_shadow.forecasts f join nba_v2_shadow.judgments j on f.id=j.forecast_id) select p,late,count(*),array_agg(distinct r),sum((v=.5)::int) ties,sum(((r='win')=(v>=.5))::int) hits,sum((r='loss')::int) unders from x group by 1,2 order by 1,2;
```

[Análisis NBA de primera mitad y Q4 con cuotas, ROI y validación propuesta](NBA_H1_Q4_20261203.md)
