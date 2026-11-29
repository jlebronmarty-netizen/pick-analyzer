# Evaluación experimental NBA al 29 de noviembre, 3:20 p. m. de Puerto Rico

Se aplicó NBA_STAT_V1 a las inscripciones prospectivas de Player Props con un corte exclusivo a las 19:20 UTC. Se leyeron de Pick las inscripciones, el recibo original, dos versiones del calendario por jornada y la evidencia individual y de jugada a jugada disponible en el corte. Los escenarios FINAL_CON_OT y SIN_OT se evalúan por separado. Los 16 partidos finales de los días 27 y 28 terminaron en cuatro períodos. No se suman los dos escenarios.

| Jornada PR | Inscripciones | Aciertos | Fallos | DNP | Pendientes | Accuracy | Unidades liquidadas | Unidades ganadas | Unidades perdidas | Neto | ROI hipotético |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 27 nov | 2,002 | 973 | 974 | 31 | 24 | 49.97 % | 1,947 | 800.46 | 974 | −173.54 | −8.91 % |
| 28 nov | 2,088 | 899 | 1,005 | 165 | 19 | 47.22 % | 1,904 | 732.45 | 1,005 | −272.55 | −14.31 % |
| 29 nov | 1,115 | 0 | 0 | 0 | 1,115 | — | 0 | 0 | 0 | 0 | — |

Cada fila suma inscripciones, incluidas selecciones que coinciden entre estrategias. Los importes describen una unidad hipotética por inscripción. Para comparar estrategias, usar metodología, alcance del ranking, mercado, banda y posición congelada. Pendientes y DNP generan cero exposición. El libro oficial al corte registra 196 DNP y cero decisiones con exposición.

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
