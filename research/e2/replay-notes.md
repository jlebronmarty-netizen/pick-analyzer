# Períodos, primera mitad y reglas de prórroga

real-input.sql extrae hasta dos contratos por período y mercado técnico con capturas y precios previos, y cuatro marcadores de cierre de cuarto en los datos de jugada por jugada. real-replay.mjs vuelve a congelar cada original en SQLite, reconcilia el marcador con el resultado y repite ambas escrituras. En H2 se comprueban las dos convenciones sobre partidos terminados en regulación. La ruta valida la liquidación de un pronóstico existente. La generación nueva, el equipo del operador final y las reglas regionales requieren evidencia independiente.

h1-walk.py compara modelos con datos que tenían recibo anterior a cada decisión. Usa un dato por partido, entrenamiento creciente y una cohorte común de diciembre. Las bandas por lado se refieren al lado archivado. El bootstrap remuestrea partidos; el calendario y la repetición de equipos pueden aumentar la dependencia. El umbral, las ponderaciones y las penalizaciones son de investigación.

overtime-impact.sql coteja todo el marcador individual de puntos y triples contra el box score antes de usar la suma de jugadas hasta Q4. Los dos escenarios se evalúan sobre los mismos identificadores de cuota. El efecto observado en la submuestra no se extrapola a otras estadísticas ni sirve para reclasificar históricos con jurisdicción desconocida.

En el corte del 31-dic-2026 se conciliaron 56 originales en 23 familias. generate-periods.mjs generó y liquidó 50 casos en 20 familias a partir del historial previo. Las otras tres son de segunda mitad. La mezcla de primera mitad redujo el MAE en 0.0428 sobre 126 juegos, con intervalo pareado que cruza cero. La prueba OT tuvo 41 cuotas de puntos/triples de tres juegos cotejadas contra los marcadores individuales; cambió el resultado de una.
