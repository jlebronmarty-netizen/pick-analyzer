# SportsAPI · investigación de integración

Prototipo aislado de Pick Analyzer. Ejecutar con Node 22 o superior:

    node --test research/fase-j/client.test.mjs

El transporte se inyecta y las pruebas emplean exclusivamente respuestas sintéticas. El cliente permanece desactivado por defecto. Acepta búsqueda y fixtures, registra tiempos UTC y estado HTTP, evita incluir URL completa, cabeceras, cuerpo o excepciones en los recibos, y respeta reintentos y presupuesto. La paginación usa page para búsqueda y nextCursor para fixtures. La normalización conserva la identidad del encuentro aun cuando sus participantes repitan partido. Se limita la vida útil del caché a la menor duración entre TTL y licencia. El almacenamiento duradero compartido y una prueba de paridad por liga son requisitos previos para conectar cualquier transporte real.

La ruta existente de producción agrupa varios errores HTTP como BAD_RESPONSE, incluido 402. La expiración de la cuenta es consistente con la secuencia observada. El estado HTTP original no se puede recuperar a partir del código agrupado. Mantener la distinción entre errores de autenticación, permisos, presupuesto, red y esquema. Validar derechos de datos, identificadores, marcas de tiempo y estados antes de aprobar la integración. La investigación no cambia crons, modelos ni consumidores. Referencias: https://sportsapi.app/docs/search/query · https://sportsapi.app/docs/fixtures/list · https://sportsapi.app/terms · https://sportsapi.app/pricing .
