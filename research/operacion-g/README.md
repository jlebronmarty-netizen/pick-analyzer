# Validación operacional G · 2026-12-31

Trabajo de desarrollo con extracciones privadas, consultas de lectura y SQLite local. Las respuestas originales se conservan en el expediente privado. El repositorio contiene los métodos. Ningún archivo de esta carpeta instala un cron.

| Línea | Evidencia del ensayo | Condición pendiente |
|---|---|---|
| NCAAB | Recuperación independiente ya medida en 32.33 s. El escritor de desarrollo registra el ciclo de origen. | El escritor publicado carece de esa columna. Comprobar una identidad privada limitada y costo marginal antes de probar un ciclo. |
| NBA períodos | 9,067 contratos con precio previo. 2,417 generaciones reproducidas en 67 partidos y 23 familias. En H2 se usan 4 partidos previos como referencia de liga en el arranque. | Ocho desacuerdos en dos partidos, 27 empates con regla sin identificar. El archivo HoopsAPI no acredita el operador regional. |
| NBA jugadores | 5,144 precios de asistencias y rebotes. Ocho métodos comparados sobre las mismas observaciones. | Validar versión congelada, participación y reglas por contrato en jornadas posteriores. |
| NCAAF | Congelación semanal inmutable en pruebas, separada por temporada, fase, semana ISO local y modelo. | W53 reconstruida. Falta emisión semanal prospectiva y liquidar cuatro bowls después de recibir finales. |
| TT | Máquina de estados transaccional y referencias cronológicas por jugador. | Conciliar identidad y evitar reutilizar finales. |

## Reproducción

Desde esta carpeta, con Python 3, NumPy y Node con node:sqlite, indicar los directorios de entradas extraídas con las consultas SQL y un directorio de salida. Las rutas se especifican como argumentos. H1 usa la consulta h1-input.sql de la rama E2, y los finales por período period-history.sql de la misma rama.

1. Ejecutar props.py con la carpeta de entradas y la de salidas. Ejecutar participation.py con las mismas rutas. Ejecutar prospective.py con pregame.ndjson y la carpeta quotes. El reloj del replay reproduce la decisión histórica. La hora real de creación de estos archivos es posterior.
2. Ejecutar period-replay.py con period-history.json, la carpeta fullreplay y el CSV de destino. Se deduplican IDs y se conserva el primer cierre capturado por partido. Para H2 el resultado incluye OT cuando el PBP contiene los cierres completos. El comparador ajustado por rival exige tres partidos por equipo. El arranque de H2 admite un comparador separado con al menos tres partidos previos de liga. Identificar esta rama en el campo method.
3. Ejecutar h1.py sobre la carpeta h1. La diferencia es MAE combinado menos MAE de la línea. Las pruebas por signo y Holm son exploratorias. La confirmación prospectiva requiere jornadas posteriores.
4. Ejecutar weekly.py con week-receipt.json y contract.py sin argumentos. La fase debe provenir del calendario verificado. La función de selección prohíbe leer un perfil antes de su creación efectiva.
5. Ejecutar node tt-watch.test.mjs y tt-evaluate.py con datos nuevos, carpeta de los originales tt-check y salida. El orden de participantes y el identificador del proveedor se conservan. Las coincidencias por nombre normalizado ±24 h solo forman la cola de revisión. El análisis estadístico utiliza el nombre archivado sin unir alias.
6. Conservar por separado la liquidación estadística, el resultado del operador y las hipótesis de una simulación. Una regla vigente de FanDuel PR o Circa Nevada no identifica una casa histórica a partir del nombre de un distribuidor.

## Decisión prospectiva de props

Congelar por oferta y momento el precio, la línea, casa y jurisdicción, versión y recibos de estadísticas, contexto, original, comparador simple y combinado. Guardar los resultados aparte. Registrar abstenciones, ausencias de precio y desistimientos. En la reproducción se usan cuotas observadas simultáneamente, agrupadas al segundo. Para un ranking del día se necesita una instantánea de ofertas aún vigentes a un mismo corte. Distintas líneas o precios de la misma selección pueden coexistir en el universo. Para un retorno de cartera, admitir como máximo una orden por jugador, partido y mercado y verificar disponibilidad de ejecución.

Mantener fijas las versiones y umbrales antes de observar nuevos resultados. Comparar primero MAE pareado, Brier, calibración, cobertura, tasa de selección y rendimiento después del precio, con intervalos por partido y control de multiplicidad. Propuesta de trabajo: 100 partidos independientes iniciales por mercado, seguidos de un bloque futuro previamente reservado. Este tamaño es un hito de revisión, no un umbral de certificación. Revisar lesiones, rotaciones, DNP y reglas del boleto. Un prospecto que reduce MAE puede seleccionar precios con pérdidas. Continuar el archivo si el ROI cae.

## Fuentes

- https://www.fanduel.com/fanduel-sportsbook-house-rules-pr
- https://www.circasports.com/house-rules
- https://supabase.com/docs/guides/platform/billing-on-supabase
- https://vercel.com/changelog/reduced-pricing-for-turbo-build-machines
- https://docs.github.com/en/actions/reference/runners/github-hosted-runners

### Corrección del validador de períodos

Los ocho desacuerdos de la primera lectura provienen de marcadores parciales incorrectos en el registro de fin de cuarto del play-by-play. Las planillas oficiales de Detroit–Cleveland (0022600389) y Orlando–Charlotte (0022600424) permiten conciliar los ocho con la liquidación estadística archivada. El validador official-periods.py registra los dos valores y la fuente sin alterar el precio, la decisión ni el original. Los 27 empates de ganador siguen requiriendo los términos del boleto para clasificarlos como devolución. Las demás filas PBP no cuentan con doble fuente independiente individual. El código adjudica estos dos partidos exclusivamente para evaluación posterior. Si se va a automatizar, exíjase una planilla oficial por partido y consérvese el desacuerdo.
