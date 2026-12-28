# Seguimiento del tracker NBA · 28 de diciembre de 2026

| Cambio | Estado | Evidencia y criterio de cierre |
|---|---|---|
| Conciliar capturas y calificaciones | Verificado en lectura | 45,933 entradas, 45,933 claves distintas (snapshot_id, quote_id), 21,656 pares juego/cuota, 185 juegos. Cero entradas registradas al comienzo o después y cero calificaciones anteriores a su entrada. |
| Clasificar pendientes | Verificado en lectura | 44,403 pendientes. 542 prepartido y 43,861 con más de 24 h desde el inicio. Las 43,861 son de FanDuel y tienen OT=NOT_VERIFIED. En 14 juegos (5,365 entradas) tampoco consta captura de estadísticas individuales. Los grupos se solapan. |
| Revisar liquidación | Bloqueo contractual | Las 1,530 calificaciones son DNP. La función settleContract permite DNP acreditado antes del control de prórroga y exige una regla verificable para resolver por estadística. Falta conciliar edición, operador, vigencia y alcance por mercado y período con los recibos originales. |
| Verificar ejecución natural | Verificado | 3:30 p. m. PR: 44 capturas intentadas y 44 snapshots registrados en ese minuto. 4:01 p. m. PR: OK, cero intentos de captura y liquidación, 181 juegos pendientes en el recibo. El conteo de juegos de la consulta posterior fue 185. Los cortes difieren. |
| Optimizar la lectura del registro | Propuesta en revisión | Consulta de solo lectura limitada a la estrategia y ventana antes de agrupar. Para frecuencia histórica, general, banda −250, sin filtros adicionales: comparación SQL bilateral para el acumulado y el día 28; 15 filas y cero diferencias en cada comparación. Pendiente instalar la función y comprobar la llamada RPC con el rol de la app. |
| Diseño en escritorio y móvil | Aprobado por el usuario el 28 de diciembre de 2026 | Resumen del Top 10, separación de pendientes, DNP y decididos, filtros desplegables. Capturas del componente con filas reales y filtros iniciales, generadas en un entorno aislado. 390 y 1,240 px, sin desbordamiento y se verificó la apertura de filtros. |
| Identificar capturas nunca creadas en ciclos fallidos | Abierto | No es posible contarlas a partir del registro de entradas. Requiere reconciliar oportunidades prepartido archivadas y recibos por ciclo. |
| Resto de la auditoría | Abierto | Market Intelligence, Portfolio Intelligence, NHL PP/PK y prueba de navegación del PR #438 conservan seguimiento pendiente. |

## Siguiente verificación
Revisar primero los contratos de partido completo en los juegos que ya tienen estadísticas archivadas. Toda regla aplicada debe tener evidencia de operador, mercado, fecha y tratamiento de prórroga. Mantener por separado cualquier cálculo experimental. La aprobación visual y la habilitación de cambios en producción son decisiones separadas.
