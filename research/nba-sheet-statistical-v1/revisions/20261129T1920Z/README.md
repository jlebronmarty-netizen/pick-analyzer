# Evaluación experimental NBA al 29 de noviembre, 3:20 p. m. de Puerto Rico

Se aplicó NBA_STAT_V1 a las inscripciones prospectivas de Player Props con un corte exclusivo a las 19:20 UTC. Se leyeron de Pick las inscripciones, el recibo original, dos versiones del calendario por jornada y la evidencia individual y de jugada a jugada disponible en el corte. Los escenarios FINAL_CON_OT y SIN_OT se evalúan por separado. Los 16 partidos finales de los días 27 y 28 terminaron en cuatro períodos. No se suman los dos escenarios.

| Jornada PR | Inscripciones | Con valor para evaluar | DNP | Pendientes |
|---|---:|---:|---:|---:|
| 27 nov | 2,002 | 1,947 | 31 | 24 |
| 28 nov | 2,088 | 1,904 | 165 | 19 |
| 29 nov | 1,115 | 0 | 0 | 1,115 |

Los conteos de cobertura incluyen selecciones compartidas entre estrategias. El rendimiento se presenta dentro de cada metodología y banda. La tabla siguiente usa los rankings de mercado en la banda −250 o mejor y un solo escenario (FINAL_CON_OT). En cada fila los mercados son disjuntos. La unidad de exposición es una unidad hipotética por inscripción elegible. Los pendientes y los DNP quedan fuera de los denominadores.

| Jornada | Metodología | Aciertos | Fallos | Accuracy | Unidades liquidadas | Ganadas | Perdidas | Neto | ROI hipotético |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 27 | Condiciones favorables | 209 | 193 | 51.99% | 402 | 185.59 | 193 | -7.41 | -1.84% |
| 27 | Frecuencia histórica | 164 | 185 | 46.99% | 349 | 139.05 | 185 | -45.95 | -13.16% |
| 27 | Brecha en unidades | 185 | 175 | 51.39% | 360 | 148.63 | 175 | -26.37 | -7.33% |
| 27 | Brecha porcentual | 164 | 163 | 50.15% | 327 | 129.33 | 163 | -33.67 | -10.30% |
| 27 | Proyección L5 | 64 | 76 | 45.71% | 140 | 52.71 | 76 | -23.29 | -16.64% |
| 27 | Proyección L10 | 64 | 79 | 44.76% | 143 | 51.80 | 79 | -27.20 | -19.02% |
| 28 | Condiciones favorables | 160 | 169 | 48.63% | 329 | 133.94 | 169 | -35.06 | -10.66% |
| 28 | Frecuencia histórica | 153 | 205 | 42.74% | 358 | 127.91 | 205 | -77.09 | -21.53% |
| 28 | Brecha en unidades | 169 | 183 | 48.01% | 352 | 138.60 | 183 | -44.40 | -12.61% |
| 28 | Brecha porcentual | 166 | 185 | 47.29% | 351 | 135.19 | 185 | -49.81 | -14.19% |
| 28 | Proyección L5 | 70 | 71 | 49.65% | 141 | 52.90 | 71 | -18.10 | -12.84% |
| 28 | Proyección L10 | 72 | 78 | 48.00% | 150 | 53.87 | 78 | -24.13 | -16.09% |

El libro oficial al corte registra 196 DNP y cero decisiones con exposición.

El padrón del 27 coincide con las 2,002 identidades y los campos prepartido del piloto original. Cambió únicamente el estado oficial consultado en 15 inscripciones. De los 473 pendientes del piloto, 434 pasaron a decisión y 15 a DNP. Persisten 24 sin PBP suficiente. Las decisiones recuperadas corresponden a los juegos 21718198 (190), 21718203 (164) y New Orleans–LA Clippers, 21718202 (80, con 56 aciertos y 24 fallos). Los dos pendientes adicionales de este último partido son de primer cuarto. El día 28 faltó PBP para 6 y una estadística conciliada para 13. El 29 los diez juegos figuraban programados en el último calendario disponible al corte.

## Archivos y reproducción

Los tres paquetes contienen el padrón y la evidencia de su jornada. El [piloto original](../../2026-11-27.input.json.gz) conserva su corte. El [desglose de cobertura](cobertura.csv) incluye mercado y período, y el [resumen por metodología](metodologias.csv) usa las cohortes por mercado en la banda −250 o mejor. [Posiciones y Tops](posiciones-y-tops.csv.gz) incluye ambas bandas, las seis metodologías, los alcances originales, posiciones 1–10 y Top 1/3/5/7/10. Las columnas de accuracy y ROI de los CSV usan fracciones. El recálculo independiente con Decimal contrastó 4,020, 3,960 y 3,360 agrupaciones, respectivamente.

Desde la raíz del repositorio, con Node 24 y Python 3, este ejemplo reproduce el 27. Cambiar el día reproduce las otras jornadas.

```sh
lab=research/nba-sheet-statistical-v1
revision="$lab/revisions/20261129T1920Z"
(cd "$revision" && sha256sum -c SHA256SUMS)
input="$revision/2026-11-27.input.json.gz"
out=$(mktemp -d)
node "$lab/evaluate.mjs" "$input" "$out"
python3 "$lab/verify_decimal.py" "$out" "$input"
```
