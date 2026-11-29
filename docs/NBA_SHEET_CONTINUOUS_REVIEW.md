# NBA Cheat Sheets · evaluación experimental continua

## Estado de revisión

Player Props V1 usa las selecciones originales de rate, conditions, gap, pct, projection_five y projection_ten. El piloto conserva su política, archivo comprimido y cálculo independiente Decimal. Cada método, ranking de origen, banda y escenario se consulta por separado. El registro contractual anterior, incluida la comparación con Pick, se conserva en /nba-cheat-sheets/tracker/registro. La vista certificada muestra el universo de inscripciones pendientes de certificación hasta integrar vínculos regionales aprobados en #419. Un DNP deportivo registrado en el libro original no acredita las reglas regionales de una oferta. El informe experimental carece de efectos contractuales.

La ruta privada /nba-cheat-sheets/tracker presenta ambos libros. El Preview sin lectura continua usa explícitamente el archivo de 2,002 inscripciones del 27 de noviembre. En producción el lector experimental requiere NBA_SHEET_STATISTICAL_READ_ENABLED. El lector del registro contractual original conserva sus controles previos.

## Reproducción e integridad

La política se encuentra en research/nba-sheet-statistical-v1/POLICY.md. El módulo statistical-v1.mjs es compartido entre reproducción y proceso programado. El control NBA Cheat Sheets statistical V1 reproduce ambos escenarios y compara 4,020 celdas con Python Decimal. El ensayo PostgreSQL local comprueba los reintentos, permisos, preservación de la posición y ausencia de cambios al registro contractual. El adaptador coteja la tarjeta en su posición original, el recibo prepartido, precio, jugador, lado y período. Una consulta fallida se registra como fallo del proceso y se reintenta, conservando la última evaluación válida.

El proceso existente runSheetTick comprueba una bandera independiente y visita hasta cuatro partidos comenzados, por orden del último intento. Lee todos los inscritos en páginas ordenadas de 500 y las fuentes NBA archivadas. La transacción por partido valida que los dos escenarios cubran todo el padrón, serializa reintentos y rechaza cortes antiguos. La revisión guarda clave original, versión, corte, digest de evidencia, valor, estado, motivo y hora del servidor. Los cambios de evidencia conservan las revisiones anteriores. Las filas originales suministran cuota y posición al reporte. No hay reconstrucción histórica de selecciones.

Una victoria arriesga una unidad y gana según el precio americano original. El push aumenta unidades liquidadas en una y aporta cero al saldo. DNP, anulados y pendientes aportan cero exposición. La cobertura cuenta decisiones, pushes y estados sin acción sobre inscripciones. El contrato económico usa partido, jugador, mercado, período, lado, línea y casa. La evolución acumula por jornada PR dentro de cada ventana (semana desde lunes). Un punto representa una jornada con exposición acumulada. Las muestras compartidas y los Tops superpuestos nunca se suman. La concentración es la mayor participación de un partido o jugador. Los intervalos aproximados del 95 % para tasas usan residuos centrados y agrupaciones por jugador y partido. Se suman las dos varianzas de conglomerados de una vía sin descontar su intersección. Se exigen 30 grupos en cada dimensión, 10 jornadas, concentración máxima del 20 % y variación positiva. No son probabilidades de una jugada.

## Archivo consultado

El 28 de noviembre a las 4:36 p. m. PR había 2,002 inscripciones del 27 y 1,436 del 28. El primer partido del 28 empezaba a las 6 p. m. PR. El archivo operacional seguía sin box individual para 21718198, 21718202 y 21718203 (460 inscripciones) y sin PBP para 21718200 y 21718201 (13 inscripciones Q1). No se solicitó una nueva captura. El corte congelado sigue mostrando 1,513 decisiones y 16 DNP en cada escenario.

## Publicación y reversión

1. Revisar el Preview privado y el control dedicado, conservar #419 independiente y cotejar los privilegios efectivos del destino. Las propuestas SQL están fuera de supabase/migrations. Ningún despliegue las instala.
2. Tras autorización, instalar research/nba-sheet-statistical-v1/continuous.sql en una única transacción con las dos banderas apagadas. Comprobar RLS, ausencia de permisos públicos, lectura sin delegación y RPC limitadas a service_role. Un permiso efectivo adicional bloquea la activación.
3. Habilitar el lector después de probar la lectura privada. Habilitar el escritor exclusivamente con NBA_SHEET_STATISTICAL_WRITER_ENABLED=true tras autorización separada. El cron NBA existente realiza las evaluaciones. Revisar dos ticks naturales y cotejar el primer resultado con el recibo, posición, valor estadístico y ambas versiones de prórroga.
4. Ante un fallo, apagar primero el escritor experimental y después el lector. Conservar tablas y revisiones para conciliación. El registro de Player Props original, NBA predictivo y trackers de otros deportes siguen su ciclo propio.
5. NCAAB descriptivo se revisa en #417, commit d1675ac4. Nueve workflows aprobados y Preview READY. Validación privada previa a 390 y 1440 px de navegación con NBA/NHL/NCAAB y sustitución del Top 10. Revisar el commit exacto, compatibilidad y Preview antes de autorizar la interfaz descriptiva. Mantener los escritores de NHL y NCAAB apagados.
