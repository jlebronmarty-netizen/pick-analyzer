# NBA Cheat Sheets · laboratorio estadístico V1

Piloto aislado del 27 de noviembre de 2026. La política quedó congelada en Git en 116ec8e3 antes del cruce. El resultado experimental mide el comportamiento de las selecciones inscritas bajo esa política. El libro contractual de producción sigue independiente.

| Cobertura | Resultado |
|---|---:|
| Inscripciones originales cotejadas con su posición y cuota | 2,002 |
| Decisiones estadísticas | 1,513 |
| DNP verificados | 16 |
| Pendientes por box individual | 460 |
| Pendientes por jugada a jugada de Q1 | 13 |
| Decisiones contractuales al corte | 0 |

Hubo 1,494 decisiones FT y 19 de Q1. Las 1,513 decisiones incluyen 748 recibos de cuota y 579 combinaciones distintas de partido, jugador, mercado, período, lado, línea y libro. Una oferta puede aparecer en más de un ranking. Las once actas conciliadas indican cuatro cuartos. Ambos escenarios tienen los mismos valores en las 2,002 inscripciones. No hay un partido con OT en esta muestra que permita medir una diferencia real.

## Rankings por mercado, cuota −250 o mejor

| Método | Aciertos | Fallos | Accuracy | Ganadas | Perdidas | Neto | ROI |
|---|---:|---:|---:|---:|---:|---:|---:|
| Condiciones favorables | 165 | 147 | 52.88% | 143.86 | 147 | −3.14 | −1.01% |
| Brecha | 142 | 131 | 52.01% | 113.27 | 131 | −17.73 | −6.49% |
| Brecha porcentual | 129 | 128 | 50.19% | 100.75 | 128 | −27.25 | −10.60% |
| Proyección L5 | 51 | 56 | 47.66% | 42.02 | 56 | −13.98 | −13.06% |
| Proyección L10 | 53 | 57 | 48.18% | 43.09 | 57 | −13.91 | −12.64% |
| Frecuencia | 125 | 140 | 47.17% | 105.10 | 140 | −34.90 | −13.17% |

La exposición de cada fila es el número de aciertos más fallos al haber cero pushes. Esta vista aporta 1,324 decisiones de inscripción. Otras 165 corresponden al ranking general de esa banda y 24 a la banda −251 a −650 (12 de rankings por mercado y 12 del general). Cada cohorte conserva sus resultados. Las posiciones se refieren al primer ingreso en el ranking. Los Tops acumulados se solapan.

## Reproducción local

Usar Node 24 y Python 3 desde este directorio. El laboratorio lee el paquete congelado y sólo escribe ficheros de salida. No requiere claves, conexiones de red, migraciones ni acceso de escritura.

```sh
sha256sum 2026-11-27.input.json.gz
node --test evaluate.test.mjs
node evaluate.mjs 2026-11-27.input.json.gz ./out
python3 verify_decimal.py ./out
python3 render.py ./out ./out/informe.html
```

SHA-256 del paquete: `3a0fb267c6dfaec8258e1b279c329c93c5d0f994d961aff9946242d8670365e1`. Contiene los campos necesarios de las dos últimas fotografías de calendario, boxes y eventos archivados para las estadísticas solicitadas. Los recibos de cuotas están representados por sus identificadores y el resultado del cotejo original. El archivo de entrada incluye el estado oficial al corte únicamente para auditar DNP o anulación. Se verifican los DNP por sus propios minutos y contadores. Las estadísticas posteriores al corte quedan fuera de esta versión del informe.

La extracción de inscripciones se hizo en páginas ordenadas por snapshot y cuota. Se cotejaron el JSON de la tarjeta y la posición con la lista congelada, la cuota y el comparador de la fuente con la inscripción y las horas de captura con el inicio. El programa exige claves únicas, conteo íntegro y evidencia final conciliada. Las ventanas por período exigen evidencia de participación. `inscripciones.csv` conserva el detalle de los dos escenarios. `clasificaciones.csv` contiene 4,020 filas con los denominadores, posiciones 1–10 y Top 1/3/5/7/10 de cada estrategia, mercado y período observado. El campo TODOS resume el alcance indicado. `resumen.csv` recoge únicamente el subconjunto definido en la política.

El recálculo independiente en Python cotejó cada valor FT directamente con los componentes del box y cada valor de Q1 directamente con las jugadas de anotación. Usó aritmética decimal para validar los resultados y cada uno de los 4,020 desgloses. Un caso de prueba con prórroga verifica que el efecto sobre un combinado se pueda identificar cuando exista evidencia individual completa.

## Cobertura y certificación

La relectura de las fuentes existentes para 21718198, 21718202 y 21718203 no encontró box en el contexto, filas individuales compactas, manifiesto de archivo GOAT ni objetos de box en los prefijos privados consultados. Para 21718200 y 21718201 existen boxes y materialización de estadísticas FT; falta PBP apto para esas 13 inscripciones Q1. Una reejecución con evidencia deportiva adicional debe conservar el paquete y resultado actuales y emitir otra revisión con su propio corte.

El archivo genérico de cuotas deportivas examinado sólo aporta Moneyline, spread y total a nivel de encuentro en la consulta FanDuel NBA de esa jornada. Las líneas de jugador originales de BALLDONTLIE tienen la jurisdicción regional pendiente. La vía contractual se documentó en [la revisión regional #419](https://github.com/jlebronmarty-netizen/pick-analyzer/pull/419) y [el acta #412](https://github.com/jlebronmarty-netizen/pick-analyzer/pull/412). La tarea de seguimiento NBA permanece abierta.
