# Reproducción de la fase I

Trabajar en un directorio privado de investigación. Los paquetes de la biblioteca Pick_Operacion_G.zip, Pick_Operacion_H.zip y Pick_Operacion_I.zip contienen las entradas de sus respectivas fechas. Extraer H e I en la raíz y G bajo h/g. Desde la raíz se ejecutan los comandos siguientes con Python 3, NumPy, Pandas y SciPy, Node 24 y PostgreSQL 17. Las capturas reflejan el tracker privado, no una interfaz desplegada.

    python i/dev/analysis.py
    python i/dev/context-extra.py
    python i/dev/alternatives.py
    python i/dev/summarize.py
    python i/dev/rank-impact.py
    python i/dev/tt-batches.py
    python i/dev/queue.py
    python i/dev/pilot.py i/out/ledger.sqlite
    python i/dev/versions.py
    node i/dev/regression.mjs
    node i/dev/fractional.test.mjs
    node i/dev/expiry-test.mjs
    PG_DRIVER=/ruta/al/paquete/pg PG17_BIN=/ruta/a/bin/pg17 python i/dev/gateway-fixture.py

El gateway de prueba crea un clúster temporal aislado en loopback con contraseña aleatoria, despacha una única capacidad y elimina el clúster al terminar. El gateway real requiere un supervisor confiable independiente del escritor, con conexión de alcance comprobado. El proceso de desarrollo no programa ciclos. El archivo i/overlay contiene exclusivamente correcciones candidatas. En GitHub se guardan sus equivalentes bajo src y los scripts bajo research/fase-i. El paquete privado conserva la disposición exacta usada por las pruebas, las fuentes puntuales del commit auditado y los resultados verificables.
