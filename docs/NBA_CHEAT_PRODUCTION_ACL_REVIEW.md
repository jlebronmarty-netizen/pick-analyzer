# NBA Cheat Sheets · control de publicación en producción

## 66 inscripciones sin acción por DNP · 19 de diciembre de 2026, 4:30 y 5:00 a. m. PR

Supabase registró 40 DNP en el ciclo de las 04:30 y 26 en el de las 05:00. Los boxes normalizados de `nba_goat_player_game_research_v1`, archivados antes de ambos ciclos, muestran cero minutos, puntos, rebotes y asistencias para los cinco jugadores. Las 66 inscripciones tienen valor estadístico y resultado de Pick nulos.

| Hora PR | Partido | Jugador | Inscripciones DNP |
|---|---:|---:|---:|
| 04:30 | 21718299 | 85 | 5 |
| 04:30 | 21718299 | 1057266813 | 11 |
| 04:30 | 21718301 | 313 | 24 |
| 05:00 | 21718303 | 277 | 5 |
| 05:00 | 21718303 | 666633 | 21 |

Vercel registró 40 intentos de liquidación a las 04:30:29 (`8692v-1797669025170-9dff0eec55aa`) y 26 a las 05:00:32 (`xln6p-1797670825423-4a2a2fea3c6c`). Ambas ejecuciones naturales terminaron OK con cero llamadas del tracker a proveedores.

Al corte de las 05:08 PR quedaban 35,693 inscripciones pendientes y 1,177 DNP. El recálculo desde las posiciones originales coincidió en los 772 grupos de posiciones individuales y Top 1/3/5/7/10 de las seis metodologías. Las pendientes y los DNP quedaron fuera de los denominadores. Las unidades liquidadas, ganadas, perdidas y netas sumaron cero, con cero pares decididos con Pick. Accuracy y ROI siguen sin denominador. Sigue pendiente el primer acierto o fallo verificable.

## 54 inscripciones sin acción por DNP · 19 de diciembre de 2026, 4:00 a. m. PR

Supabase registró 54 DNP a las 04:00:27 PR, todos con valor estadístico y resultado de Pick nulos. Los boxes normalizados de `nba_goat_player_game_research_v1`, archivados antes de la liquidación, muestran 0.000 minutos, cero puntos, cero rebotes y cero asistencias para los cuatro jugadores.

| Partido | Jugador | Inscripciones DNP |
|---|---:|---:|
| 21718295 | 475 | 4 |
| 21718295 | 17553994 | 4 |
| 21718296 | 117 | 17 |
| 21718296 | 414 | 29 |

El ciclo de las 04:00:29 PR (`dmb7l-1797667225296-4073b8d8b606`) registró 54 intentos de liquidación. El de las 03:30:29 PR (`f7ft9-1797665425292-d2a91c4906a2`) registró cero. Ambos terminaron OK con cero llamadas del tracker a proveedores.

Al corte había 35,602 inscripciones pendientes y 1,111 DNP. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Los pendientes y DNP quedaron fuera de los denominadores. Las unidades liquidadas, ganadas, perdidas y netas siguen en cero, sin pares decididos con Pick. Accuracy y ROI siguen sin denominador. Queda pendiente el primer acierto o fallo verificable.

## Fallo de liquidación · 19 de diciembre de 2026, 12:01 a. m. PR

A las 00:01:55 PR, Vercel registró `PARTIAL_FAILURE` en la solicitud `gr4hh-1797652825518-0a7bb43b1fc4` del despliegue de producción `dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W`. La captura reportó cero intentos y cero expiraciones. La liquidación devolvió `FAILED`, con causa y número de contratos procesados sin determinar. El tracker reportó cero llamadas a proveedores. La ejecución anterior, a las 23:30:29 PR del 18 de diciembre (`tf8dg-1797651025202-ac7ead514381`), terminó OK con 139 partidos pendientes y cero intentos de liquidación.

Al corte de las 00:09 PR, Supabase conservaba 35,051 inscripciones pendientes y 1,057 DNP sin acción. Los 772 grupos de posiciones originales y Top 1/3/5/7/10 de las seis metodologías coincidieron con el recálculo. Hubo cero pares decididos con Pick y cero unidades liquidadas, ganadas, perdidas y netas. Accuracy y ROI siguen sin denominador. Queda sin verificar la cobertura de liquidación del ciclo de medianoche y sigue pendiente el primer acierto o fallo conciliado con su fuente deportiva.

### Ciclos posteriores al fallo

El 19 de diciembre, los dos ciclos naturales siguientes terminaron OK en el mismo despliegue. A las 00:30:27 PR, Vercel registró la solicitud `l8h6x-1797654625168-882eacba2045`, y a la 01:00:27 PR, la solicitud `ncthg-1797656425586-fcd228180c2d`. Cada ciclo reportó 139 partidos pendientes, cero intentos de captura o liquidación y cero llamadas del tracker a proveedores. Sigue sin determinarse cuántos contratos revisó la fase de liquidación que falló a medianoche.

A la 01:04 PR seguían pendientes 35,051 inscripciones y había 1,057 DNP sin acción. El recálculo de los 772 grupos de las seis metodologías coincidió con la vista de rendimiento. Las unidades liquidadas, ganadas, perdidas y netas seguían en cero, sin pares decididos con Pick ni denominador para accuracy o ROI.

## Dos inscripciones sin acción por DNP · 18 de diciembre de 2026, 7:30 p. m. PR

El ciclo natural de las 7:30:35 p. m. registró dos intentos de liquidación (solicitud `nj6q7-1797636625191-d1d4faa025fd`). Ambas inscripciones corresponden al jugador 201 del partido 21718288, iniciado el 16 de diciembre a las 9:00 p. m. PR. El box normalizado de `nba_goat_player_game_research_v1`, archivado antes de las liquidaciones, registra 0.000 minutos, 0 puntos, 0 rebotes y 0 asistencias. SHA-256 de la fuente: `1064e44404345eb3409f1a8570b4c3f773bc966ff85598d46d240087aa16e339`.

| Inscripción del 16 de diciembre (PR) | Contrato de partido completo | Cuota | Metodología | Posición original |
|---|---|---:|---|---:|
| 8:00:52 a. m. | Menos de 14.5 rebotes + asistencias | +104 | `rate` | 10 |
| 8:30:33 p. m. | Menos de 11.5 puntos + asistencias | −118 | `pct` | 9 |

Supabase registró ambos DNP a las 7:30:26 p. m. del 18 de diciembre, con valor estadístico y resultado de Pick nulos. El ciclo de las 8:00:35 p. m. registró cero intentos de liquidación (`k2ghf-1797638425260-ffb41edfec6e`). Ambos ciclos terminaron OK, con cero llamadas del tracker a proveedores.

Al corte de las 8:02 p. m. había 34,932 inscripciones pendientes y 1,057 DNP. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Los pendientes y DNP quedaron excluidos. Hay cero unidades liquidadas y cero pares decididos con Pick. Accuracy y ROI siguen sin denominador. Sigue pendiente la primera liquidación con acierto o fallo.

## Fallo de captura y liquidación del 18 de diciembre de 2026 a las 6:00 a. m. PR

A las 6:00:55 a. m. de Puerto Rico, el ciclo natural de producción registró `PARTIAL_FAILURE`. Tanto la captura prepartido como la liquidación devolvieron `FAILED`, con cero llamadas del tracker a proveedores. La solicitud `8hffl-1797588025173-9a01aabb7e13` del despliegue `dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W` no detalla la causa ni el número de contratos procesados. La cobertura de ambas fases queda sin verificar. El acta registra el mismo patrón a la misma hora el 17 de diciembre.

La ejecución anterior, a las 5:30:34 a. m. (solicitud `hjf68-1797586225076-d28c6e731124`), terminó OK. Reportó 52 intentos de captura, cero expiraciones, 127 partidos pendientes y cero intentos de liquidación. Las tres inscripciones nuevas desde el corte anterior se registraron a las 5:30 a. m., antes del comienzo de sus partidos.

Al corte de las 6:04 a. m., Supabase mostraba 34,498 inscripciones pendientes y 1,055 DNP sin acción. Los conteos por posición original y Top 1/3/5/7/10 coincidieron en los 772 grupos de las seis metodologías. No se detectaron inscripciones tardías ni claves de inscripción duplicadas. Hubo cero unidades liquidadas y cero pares decididos con Pick. Sin aciertos ni fallos, accuracy y ROI siguen sin denominador. Sigue pendiente la primera liquidación verificable con resultado deportivo.

### Ciclos posteriores al fallo

El 18 de diciembre, los ciclos naturales de las 6:30:35 y las 7:00:34 a. m. PR terminaron OK en el mismo despliegue (solicitudes `vrdxf-1797589825783-65d5d3a5c5ca` y `qd8gk-1797591625119-f041f4d9c69a`). Cada ciclo reportó 52 intentos de captura, cero expiraciones, 127 partidos pendientes, cero intentos de liquidación y cero llamadas del tracker a proveedores. La cobertura del ciclo fallido de las 6:00 a. m. sigue sin acreditar.

Al corte de las 7:09 a. m., Supabase registraba nueve inscripciones prepartido nuevas, 34,507 pendientes y 1,055 DNP sin acción. Los conteos por posición original y Top 1/3/5/7/10 coincidieron en los 772 grupos de las seis metodologías. Siguen en cero las unidades liquidadas y los pares decididos con Pick. La primera liquidación con acierto o fallo continúa pendiente.

## 56 inscripciones sin acción por DNP · tarde del 17 de diciembre de 2026

Los ciclos naturales de las 12:30 y la 1:00 p. m. de Puerto Rico reportaron 21 y 35 intentos de liquidación. Supabase registró el mismo número de DNP en cada ciclo. Todos fueron contratos de partido completo con valor estadístico y resultado de Pick nulos.

| Hora PR | Partido | Jugador | Inscripciones DNP |
|---|---:|---:|---:|
| 12:30 p. m. | 21718289 | 265 | 1 |
| 12:30 p. m. | 21718289 | 1091349196 | 20 |
| 1:00 p. m. | 21718290 | 1028028501 | 35 |

El box normalizado archivado antes de cada liquidación registra 0.000 minutos para los tres jugadores. Los SHA-256 de las fuentes son `be4ab53b97e488d85a4fe48929e86ea7b50f75a692ab07d6950f6b4f262608ea` (21718289) y `4d69731ec2e21ee8f57edaced9f4c5e73e25423c11b89f29ce0c41f07e905343` (21718290). Vercel registró ambos ciclos como OK, con cero capturas intentadas y cero llamadas a proveedores (solicitudes `4mb9s-1797525025418-0e1d70215875` y `q6jmw-1797526825443-e2b6c7ab3666`).

Quedan 33,126 inscripciones pendientes y 1,055 DNP. El cotejo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Las pendientes y los DNP quedaron fuera del rendimiento. Hubo cero unidades liquidadas, ganadas, perdidas o netas y cero pares decididos con Pick. Accuracy y ROI siguen sin denominador. La primera liquidación con acierto o fallo sigue pendiente.

## 54 inscripciones sin acción por DNP · 17 de diciembre de 2026

A las 11:30 a. m. de Puerto Rico, Supabase marcó 54 inscripciones de partido completo como DNP, todas con valor estadístico nulo. El box normalizado de `nba_goat_player_game_research_v1`, archivado antes de la liquidación, registra 0.000 minutos y cero puntos, rebotes, asistencias y triples para cada jugador.

| Partido | Jugador | Inscripciones DNP | SHA-256 del box |
|---|---|---:|---|
| 21718277 | 172 | 5 | `a95dcac6d97a0634d70269b87c0f1755aa7d6295fa57e33289b59f95a6296312` |
| 21718277 | 3547276 | 38 | `a95dcac6d97a0634d70269b87c0f1755aa7d6295fa57e33289b59f95a6296312` |
| 21718279 | 3547272 | 11 | `24219afdef3f2a454fbad769cf65772df04745480407dd88bbb83ffe86d03553` |

Vercel registró 54 intentos de liquidación a las 11:30:30 a. m. (`mbh8z-1797521425394-4fd802eb1d2b`) y cero a las 12:00:37 p. m. (`nvfxn-1797523225223-1a63958092ec`). Ambos ciclos terminaron OK y reportaron cero intentos de captura y cero llamadas del tracker a proveedores.

Al corte de las 12:02 p. m. había 33,182 inscripciones pendientes y 999 DNP. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Los pendientes y DNP quedaron fuera del rendimiento. Las unidades liquidadas, ganadas, perdidas y netas fueron cero. Hubo cero pares decididos con Pick. Accuracy y ROI siguen sin denominador. Queda pendiente la primera liquidación con acierto o fallo.

## Fallo de captura y liquidación del 17 de diciembre de 2026 a las 6:00 a. m. PR

A las 6:00:55 a. m., Vercel registró `PARTIAL_FAILURE` en el ciclo natural de producción. La captura y la liquidación devolvieron `FAILED`, con cero llamadas del tracker a proveedores. El registro de la solicitud `r8564-1797501625370-343e8f152e7e` del despliegue `dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W` no identifica la causa ni cuántos contratos procesó cada fase. La cobertura de ese ciclo queda sin verificar.

El ciclo de las 5:30:29 a. m. terminó OK en el mismo despliegue (solicitud `m2ptr-1797499825068-58e313649342`). Reportó 52 intentos de captura, cero expiraciones, 124 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores. Las tres inscripciones nuevas desde el corte de las 5:10 a. m. se registraron a las 5:30 a. m., antes del inicio de sus partidos, y seguían pendientes.

Al corte de las 6:01 a. m., Supabase mostraba 33,150 inscripciones pendientes y 945 DNP sin acción. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero pares decididos con Pick y cero unidades liquidadas, ganadas, perdidas o netas. La tasa de aciertos y el ROI siguen sin denominador. La primera liquidación con acierto o fallo sigue pendiente de verificación.

### Recuperación de los ciclos de las 6:30 y 7:00 a. m. PR

El 17 de diciembre de 2026, los ciclos naturales de las 6:30:29 a. m. (`xnhhb-1797503425241-050344491174`) y las 7:00:29 a. m. (`g8gwc-1797505225439-3ce27bccfd02`) terminaron OK en producción. Cada ciclo reportó 44 intentos de captura, cero expiraciones, 124 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores. Supabase registró tres inscripciones a las 6:30 y una a las 7:00, todas antes del inicio. La cobertura de la ejecución fallida de las 6:00 sigue sin verificar.

Al corte de las 7:03 a. m., había 33,154 inscripciones pendientes y 945 DNP sin acción. El recálculo desde las inscripciones y sus resultados coincidió con la vista de rendimiento en los 772 grupos de posición original y Top 1/3/5/7/10 de las seis metodologías. Hubo cero unidades liquidadas, ganadas, perdidas o netas y cero pares decididos con Pick. Accuracy y ROI siguen sin denominador. Sigue pendiente la primera liquidación con acierto o fallo.

## Fallo de captura y liquidación del 16 de diciembre de 2026 a las 6:01 p. m. PR

A las 6:01:07 p. m. de Puerto Rico, Vercel registró `PARTIAL_FAILURE` en el ciclo natural de producción. La captura y la liquidación devolvieron `FAILED` y el tracker reportó cero llamadas a proveedores. El registro de la solicitud `j6gd2-1797458425136-e4f34ea5ffef`, del despliegue `dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W`, no detalla la causa ni el número de contratos procesados. La cobertura del ciclo queda sin verificar.

El ciclo anterior terminó OK a las 5:30:37 p. m. en el mismo despliegue (solicitud `cxjr6-1797456625169-6be48dd3e3d2`). Reportó 52 intentos de captura, cero expiraciones, 111 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores. Entre las 5:03:06 y las 6:03:48 p. m., Supabase registró 12 inscripciones, todas a las 5:30 p. m., antes de sus partidos. Las 12 seguían pendientes al corte.

El acumulado era de 31,714 inscripciones pendientes y 924 DNP sin acción. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero pares decididos con Pick. Las unidades liquidadas, ganadas, perdidas y netas fueron cero. La tasa de aciertos y el ROI siguen sin denominador. Queda pendiente la primera liquidación con acierto o fallo verificable contra el box final normalizado o el PBP conciliado del período.

### Recuperación de la captura a las 6:30 y 7:00 p. m. PR

El 16 de diciembre, los dos ciclos naturales posteriores al fallo terminaron OK en el mismo despliegue. A las 6:30:37 p. m. (solicitud `xl7wr-1797460225208-7b6d94915d7e`), Supabase registró cinco inscripciones en ese minuto. A las 7:00:35 p. m. (`nxwxs-1797462025285-7155e10cde3a`) registró otras 46. Las 51 precedían al inicio de sus partidos y seguían pendientes al corte de las 7:09 p. m. Cada ciclo reportó 52 intentos de captura, cero expiraciones, 111 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores. La cobertura del ciclo fallido de las 6:01 p. m. sigue sin verificar.

Supabase mostraba 31,765 inscripciones pendientes y 924 DNP sin acción. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero pares decididos con Pick y cero unidades liquidadas, ganadas, perdidas o netas. La tasa de aciertos y el ROI siguen sin denominador.

## Fallo de captura y liquidación del 16 de diciembre de 2026 a las 6:00 a. m. PR

A las 6:00:55 a. m. el tracker registró `PARTIAL_FAILURE` en producción. Captura y liquidación devolvieron `FAILED`, con cero llamadas a proveedores. El registro de la solicitud `7pbkx-1797415225154-bff2cd2bd7f3` del despliegue `dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W` no identifica la causa ni cuántos contratos alcanzó a procesar. La cobertura de ese ciclo queda sin verificar.

El ciclo de las 5:30:33 a. m. terminó OK en el mismo despliegue (solicitud `75nzq-1797413425366-2cf74aa3ee5b`). Reportó 44 intentos de captura, cero expiraciones, 111 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores. Las 94 inscripciones desde el corte anterior se registraron a las 5:30 a. m., antes de sus partidos, y seguían pendientes.

Al corte de las 6:09 a. m., Supabase mostraba 31,246 pendientes y 924 DNP sin acción. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. No hubo pares decididos con Pick ni unidades liquidadas. El saldo económico fue cero, y la tasa de aciertos y el ROI siguen sin denominador. La primera liquidación con acierto o fallo sigue pendiente.

### Recuperación de la captura a las 6:30 y 7:00 a. m. PR

Los dos ciclos naturales siguientes terminaron OK en el mismo despliegue de producción. A las 6:30:34 a. m. Vercel registró 44 intentos de captura (`wx69w-1797417025179-d1c6ce68450b`) y Supabase registró 20 inscripciones. A las 7:00:33 a. m. hubo 52 intentos (`gbmxp-1797418825685-0429e0df6f41`) y 28 inscripciones. Las 48 precedían al inicio de sus partidos. Cada ciclo reportó cero expiraciones, 111 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores. La cobertura del ciclo fallido de las 6:00 a. m. sigue sin verificar.

Al corte de las 7:07 a. m. del 16 de diciembre había 31,294 pendientes y 924 DNP sin acción. El cotejo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero pares decididos con Pick y cero unidades liquidadas, ganadas, perdidas o netas. La tasa de aciertos y el ROI siguen sin denominador.

## Fallo de captura y liquidación del 15 de diciembre de 2026 al mediodía

A las 12:01:06 p. m. de Puerto Rico, Vercel registró `PARTIAL_FAILURE` en el ciclo del mediodía. La captura y la liquidación devolvieron `FAILED` y el tracker reportó cero llamadas a proveedores. El registro de la solicitud `74h2j-1797350425332-5fe4f07bf594`, despliegue `dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W`, carece de causa técnica y de conteos por fase. La cobertura de ese ciclo queda sin verificar.

El ciclo anterior, a las 11:30:28 a. m. (`s22vq-1797348625416-ce624f03c585`), terminó OK con 44 intentos de captura, 110 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores. Desde el corte de las 11:04 a. m., Supabase registró cuatro inscripciones prepartido, todas a las 11:30 a. m., y cero liquidaciones nuevas.

El acumulado fue de 29,873 pendientes y 908 DNP sin acción. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero unidades liquidadas y cero pares decididos con Pick. Las unidades ganadas, perdidas y netas siguen nulas. La tasa de aciertos y el ROI siguen sin denominador.

### Recuperación de la captura a las 12:30 p. m. y la 1:00 p. m. PR

Los dos ciclos siguientes terminaron OK en el mismo despliegue. A las 12:30:29 p. m. (`mqkgx-1797352225501-2c7d23540961`), Supabase registró 21 inscripciones. A la 1:00:28 p. m. (`wpmdr-1797354025464-e5e1699e92cf`), registró otras 23. Todas precedían al inicio de sus partidos. Cada ciclo reportó 44 intentos de captura, cero expiraciones, 110 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores. La cobertura del ciclo fallido del mediodía sigue sin verificar.

Al corte de la 1:02 p. m., las 44 inscripciones nuevas seguían pendientes. El total era de 29,917 pendientes y 908 DNP sin acción. El cotejo de posiciones originales y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero unidades liquidadas y cero pares decididos con Pick. Las unidades ganadas, perdidas y netas siguen nulas. La tasa de aciertos y el ROI siguen sin denominador.

## Cobertura parcial del 15 de diciembre de 2026 a las 10:02 a. m. PR

Vercel registró dos ciclos de producción OK, a las 9:30:28 a. m. (`b5ttb-1797341425220-493b884b7c8b`) y las 10:00:28 a. m. (`clxgl-1797343225242-17157be3b959`). Cada uno reportó 44 intentos de captura, cero expiraciones, 110 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores.

El conector de lectura de Supabase devolvió el error interno `-32603` en las consultas del tracker y en una consulta mínima de diagnóstico. Queda pendiente cotejar las inscripciones y liquidaciones desde las 9:02:54 a. m. PR, así como las métricas y los pares de Pick. El último corte verificado en Supabase tenía 29,830 pendientes y 908 DNP. Los intentos de captura de Vercel no permiten determinar cuántas inscripciones se guardaron.

### Lectura recuperada y cotejo hasta las 11:04 a. m. PR

Supabase permitió verificar el intervalo desde las 9:02:54 a. m. hasta las 11:04:14 a. m. del 15 de diciembre. El tracker registró 11 inscripciones a las 9:30, nueve a las 10:00, 15 a las 10:30 y cuatro a las 11:00. Las 39 precedían al inicio de sus partidos y seguían pendientes. No hubo liquidaciones nuevas. Los ciclos de las 10:30 y las 11:00 terminaron OK en producción (`jfxg8-1797345025281-2451f9cf6f85` y `jb8b6-1797346825116-bdebb5dcb2e1`). Ambos reportaron 110 partidos pendientes, cero intentos de liquidación y cero llamadas a proveedores.

El acumulado alcanzó 29,869 pendientes y 908 DNP sin acción. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Los pendientes y DNP quedaron fuera del rendimiento. Hubo cero unidades liquidadas y cero pares decididos con Pick. Las unidades ganadas, perdidas y netas siguen nulas. La tasa de aciertos y el ROI siguen sin denominador. Queda pendiente el primer acierto o fallo contractual.

## 22 inscripciones sin acción por DNP · 15 de diciembre de 2026

A las 3:30 a. m. de Puerto Rico, Supabase registró 22 DNP del partido 21718253 del 12 de diciembre. El box final normalizado de `nba_goat_player_game_research_v1` registra 0.000 minutos para ambos jugadores. El jugador 185 tenía 11 inscripciones de partido completo y dos de primer cuarto. El jugador 1028028993 tenía nueve de partido completo. Las 22 quedaron con valor nulo. El SHA-256 de la fuente del box es `1db3887b395fcf00539cd5c6a9b0ef408e830e38cba381c8d787bf17b5f2640e`.

Vercel registró dos ciclos OK a las 3:30:28 a. m. (`c5rgt-1797319825066-4f1cba2c2fc2`) y las 4:00:28 a. m. (`s5qh9-1797321625168-1de05e8343da`). Ambos reportaron 44 intentos de captura, 110 partidos pendientes y cero llamadas a proveedores. Los intentos de liquidación fueron 22 y cero, respectivamente.

Al corte de las 4:07 a. m., las 427 inscripciones nuevas estaban pendientes. El acumulado era de 29,757 pendientes y 908 DNP. Todas las inscripciones precedían al inicio del partido. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero unidades liquidadas y cero pares decididos con Pick. Las unidades ganadas, perdidas y netas siguen nulas. La tasa de aciertos y el ROI siguen sin denominador. Queda pendiente el primer acierto o fallo contractual.

## Fallo de captura y liquidación a medianoche del 15 de diciembre de 2026

El ciclo del 14 de diciembre a las 11:30:32 p. m. de Puerto Rico terminó OK (`wrkmb-1797305425220-a169b1a7e45f`). Reportó cero intentos de captura y de liquidación, con 110 partidos pendientes.

El 15 de diciembre a las 12:00:55 a. m., Vercel registró `PARTIAL_FAILURE` en el mismo despliegue (`dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W`, solicitud `v49vz-1797307225486-e64f162bf1ff`). La captura y la liquidación devolvieron `FAILED`. Ambas ejecuciones reportaron cero llamadas del tracker a proveedores. El registro disponible del ciclo fallido carece de causa técnica y de conteos por fase. Su cobertura queda sin verificar.

Entre el corte de las 11:03 p. m. y las 12:06 a. m., Supabase registró cero inscripciones y cero liquidaciones nuevas. El acumulado era de 29,352 pendientes y 886 DNP sin acción. La revisión encontró cero inscripciones tardías o duplicadas. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero unidades liquidadas y cero pares decididos con Pick. Las unidades ganadas, perdidas y netas siguen nulas. La tasa de aciertos y el ROI siguen sin denominador.

**Seguimiento al 15 de diciembre a la 1:08 a. m. PR.** Los dos ciclos posteriores terminaron OK en el mismo despliegue, a las 12:30:27 a. m. (`9kvp5-1797309025422-288f4aee30ab`) y a la 1:00:27 a. m. (`9c6s5-1797310825532-d0a17ceb9e24`). Cada uno reportó 110 partidos pendientes, cero intentos de captura o liquidación y cero llamadas del tracker a proveedores. Estos ciclos confirman que volvió a ejecutarse el tracker. La cobertura del ciclo de medianoche sigue sin verificar.

Supabase mantuvo 29,352 inscripciones pendientes y 886 DNP sin acción. El recálculo coincidió en los 772 grupos de las seis metodologías. Sigue pendiente verificar la primera liquidación con acierto o fallo.

## Recuperación de la captura tras el fallo de las 6:00 p. m. · 14 de diciembre de 2026

Los dos ciclos naturales siguientes terminaron OK en el despliegue de producción `dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W`. Supabase confirmó que las 82 inscripciones se registraron antes del inicio de sus partidos.

| Hora de Puerto Rico | Solicitud de Vercel | Inscripciones prepartido | Partidos con inscripciones |
| --- | --- | ---: | ---: |
| 6:30:40 p. m. | `jnmk9-1797287425293-5bb75ea28828` | 17 | 4 |
| 7:00:41 p. m. | `df5mw-1797289225497-2e175456234f` | 65 | 10 |

Cada ciclo reportó 54 intentos de captura, cero expiraciones, 99 partidos pendientes, cero intentos de liquidación y cero llamadas del tracker a proveedores. La cobertura del ciclo fallido de las 6:00 p. m. sigue sin verificar.

Al corte de las 7:06:59 p. m., había 28,700 inscripciones pendientes y 886 DNP sin acción. No se encontraron inscripciones tardías ni claves duplicadas. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero unidades liquidadas y cero pares decididos con Pick. Las unidades ganadas, perdidas y netas siguen nulas. La tasa de aciertos y el ROI siguen sin denominador. Continúa pendiente el primer acierto o fallo contractual.

## Fallo de captura y liquidación del 14 de diciembre de 2026 a las 6:00 p. m. PR

El ciclo de las 5:30 p. m. terminó OK a las 5:30:38 p. m. (solicitud `fqmr7-1797283825227-df59fdecab58`). Registró 54 intentos de captura, cero expiraciones, 99 partidos pendientes y cero intentos de liquidación.

A las 6:01:05 p. m., Vercel registró `PARTIAL_FAILURE` en el ciclo de las 6:00 p. m. (solicitud `wl8gr-1797285625119-fe8ea93859f4`, despliegue `dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W`). Tanto la captura como la liquidación devolvieron `FAILED`. El registro disponible para esa solicitud carece de causa técnica y de conteos por fase. Ambos ciclos reportaron cero llamadas del tracker a proveedores.

Hasta las 6:09 p. m., Supabase registraba cero inscripciones y cero liquidaciones desde las 6:00 p. m. La cobertura de ese ciclo queda sin verificar. Desde el corte de las 5:03 p. m. se sumaron 14 inscripciones prepartido. El acumulado era de 28,618 pendientes y 886 DNP sin acción, con cero inscripciones tardías o duplicadas. El recálculo de posiciones originales y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero unidades liquidadas y cero pares decididos con Pick. Las unidades ganadas, perdidas y netas siguen nulas. La tasa de aciertos y el ROI siguen sin denominador.

## 21 inscripciones sin acción por DNP · 14 de diciembre de 2026

A las 12:30 p. m. de Puerto Rico, el tracker marcó 21 inscripciones de partido completo como DNP. En los dos partidos, el box final normalizado de `nba_goat_player_game_research_v1` registra 0.000 minutos para el jugador. Las 21 inscripciones quedaron sin acción, con valor de liquidación nulo.

| Partido | Jugador (ID) | Inscripciones DNP | SHA-256 de la fuente del box |
| --- | --- | ---: | --- |
| 21718262 | 1057262518 | 18 | `e8d7edcaafdbdffa2c72f904964d2e8bf0293422c02f1dcb3c9da6718e2bb77d` |
| 21718263 | 38017688 | 3 | `e2f8bf02aee13d6b73a6eb373d231c6485522c7b2d8e153406fb5f7ebf72b5dc` |

Las ejecuciones naturales de producción de las 12:30:37 p. m. (`plkp6-1797265825287-40436e32f9fd`) y la 1:00:38 p. m. (`6zx85-1797267625448-2d86a50185be`) terminaron OK. Registraron 21 y cero intentos de liquidación, respectivamente, y cero llamadas del tracker a proveedores. Supabase registró seis inscripciones prepartido en el primer ciclo y cuatro en el segundo.

Al corte de la 1:03 p. m. había 28,399 pendientes y 886 DNP. La revisión encontró cero inscripciones tardías, duplicadas o incompletas. El recálculo por posición original y Top 1/3/5/7/10 coincidió con Supabase en los 772 grupos de las seis metodologías. Los pendientes y los DNP quedaron fuera del rendimiento. Hubo cero unidades liquidadas y cero pares decididos con Pick. Las unidades ganadas, perdidas y netas figuran como nulas. Accuracy y ROI siguen sin denominador. Queda pendiente verificar el primer acierto o fallo contractual contra el box final o el PBP conciliado del período.

## Fallo de captura y liquidación del 14 de diciembre de 2026 a las 6:00 a. m. PR

El ciclo de las 5:30:37 a. m. terminó OK (`jp85l-1797240625210-73ca4d92f032`). Registró 44 intentos de captura, cero expiraciones, 99 partidos pendientes y cero intentos de liquidación. Supabase registró 67 inscripciones prepartido de cuatro juegos en ese minuto.

A las 6:00:55 a. m., Vercel registró `PARTIAL_FAILURE` en el mismo despliegue (`dpl_DbAqrgs1FUpkaAkh9WHzSuNE3L3W`, solicitud `rxw7l-1797242425157-fce805dc5313`). Tanto la captura como la liquidación devolvieron `FAILED`. Ambos ciclos reportaron cero llamadas del tracker a proveedores. El registro de la solicitud fallida carece de causa técnica y de conteos por fase. Al corte de las 6:01:08 a. m., Supabase mostraba cero inscripciones desde las 6:00 y cero liquidaciones nuevas desde el corte anterior. La cobertura del ciclo de las 6:00 queda sin verificar.

El acumulado era de 28,290 pendientes y 865 DNP sin acción, sin inscripciones tardías ni claves duplicadas. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Las unidades liquidadas, ganadas, perdidas y netas fueron cero, sin denominador para accuracy ni ROI y sin pares decididos con Pick. Quedan pendientes la recuperación en un ciclo natural posterior y la primera liquidación con resultado verificable.

### Recuperación de la captura a las 6:30 y 7:00 a. m. PR

El 14 de diciembre, los dos ciclos naturales siguientes terminaron OK en el mismo despliegue. A las 6:30:39 a. m. (`fwr8q-1797244225417-d378c499b6d1`), Supabase registró 16 inscripciones prepartido en ocho juegos. A las 7:00:35 a. m. (`qvvpd-1797246025599-0319b5e87a5b`), registró otras 12 en tres juegos. Cada ciclo reportó 44 intentos de captura, cero expiraciones, 99 juegos pendientes, cero intentos de liquidación y cero llamadas del tracker a proveedores. Sigue sin determinarse cuántos contratos, si alguno, quedaron fuera del ciclo de las 6:00.

Al corte de las 7:09 a. m. había 28,318 inscripciones pendientes y 865 DNP sin acción. La revisión encontró cero inscripciones tardías o duplicadas. El recálculo por posición original y Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Las unidades liquidadas, ganadas, perdidas y netas siguen en cero. Accuracy y ROI carecen de denominador y hay cero pares decididos con Pick. Sigue pendiente la primera liquidación verificable contra el box final o el PBP del período.

## 84 inscripciones sin acción por DNP · noche del 13 de diciembre de 2026

El ciclo natural de las 11:30:28 p. m. de Puerto Rico (`c2mpp-1797219025219-781d3989a438`) registró 84 intentos de liquidación. Supabase registró 84 DNP entre las 11:30:27 y las 11:30:28 p. m., todos con valor estadístico nulo. El ciclo de las 12:00:27 a. m. del 14 de diciembre (`pvbmf-1797220825247-7462fdefcc10`) registró cero intentos. Ambos terminaron OK, con 99 partidos pendientes y cero llamadas del tracker a proveedores.

| Partido | Jugador | Inscripciones DNP | Períodos | SHA-256 del box normalizado |
|---|---|---:|---|---|
| 21718258 | 3547276 | 19 | FT y Q1 | `99affb19727234577b968714e55ac5069d163ecf13502a8b5e5c3c17014dfc65` |
| 21718259 | 201 | 21 | FT y Q1 | `965923ce1c01ff1050204d35913578413683a78ebb61b3b9b308afdb588b354c` |
| 21718259 | 1057268940 | 12 | FT | `965923ce1c01ff1050204d35913578413683a78ebb61b3b9b308afdb588b354c` |
| 21718260 | 3547245 | 32 | FT | `21efa71fbefce17e2dc0fc3fc717f476681d047764da26a3a218b896cc87d8bc` |

Los cuatro registros normalizados muestran cero minutos, puntos, rebotes, asistencias y triples. Al corte de las 12:04 a. m. había 27,130 pendientes y 865 DNP. El recálculo por posición original y por Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Los pendientes y DNP quedaron excluidos del rendimiento. Las unidades liquidadas, ganadas, perdidas y netas siguen en cero, sin denominador para accuracy ni ROI y sin pares decididos con Pick. No se detectaron claves duplicadas ni inscripciones tardías. Sigue pendiente la primera liquidación que permita verificar un resultado con acción.

## Fallo de captura y liquidación · 13 de diciembre de 2026

El ciclo natural de las 5:30:34 p. m. de Puerto Rico terminó OK (`kmxll-1797197425328-e1285c8b1fc3`). Registró 44 intentos de captura, 95 partidos pendientes y cero intentos de liquidación. En el mismo despliegue, el ciclo de las 6:00 p. m. informó `PARTIAL_FAILURE` a las 6:01:00 p. m. (`4fvdp-1797199225284-1b2a39b93bcb`). Tanto la captura (`freeze`) como la liquidación (`settle`) devolvieron `FAILED`. Ambos ciclos registraron cero llamadas del tracker a proveedores. El recibo del fallo carece de causa técnica y de conteos por fase. Queda sin verificar la cobertura de ese ciclo.

Supabase mostraba 26,652 inscripciones pendientes y 781 DNP sin acción. La comparación con las horas de inicio y la revisión de claves de inscripción dieron cero inscripciones tardías o duplicadas. El recálculo de las posiciones originales y los Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Las unidades liquidadas, ganadas, perdidas y netas siguen en cero, sin denominador para accuracy ni ROI y sin pares decididos con Pick. Quedan pendientes la recuperación en un ciclo natural posterior y la primera liquidación verificable.

### Recuperación en los dos ciclos siguientes

El 13 de diciembre, los ciclos naturales de las 6:30:34 p. m. (`x59rp-1797201026005-2d8aedf54876`) y las 7:00:31 p. m. (`j9nbv-1797202825092-8709e25d5ab5`), hora de Puerto Rico, terminaron OK en el mismo despliegue. Registraron 44 y 36 intentos de captura, respectivamente, sin expiraciones. La fase de liquidación reportó 96 y 97 partidos pendientes, respectivamente, con cero intentos de liquidación y cero llamadas del tracker a proveedores en ambos ciclos. La cobertura del ciclo fallido de las 6:00 p. m. sigue sin verificarse.

Al corte de las 7:05 p. m., Supabase registraba 26,925 inscripciones pendientes (273 más que al corte posterior al fallo) y 781 DNP sin acción. Se comprobaron las horas de inscripción e inicio y las claves de inscripción, sin tardías ni duplicados. Las posiciones individuales y los Top 1/3/5/7/10 coincidieron en los 772 grupos de las seis metodologías. Las unidades liquidadas, ganadas, perdidas y netas siguen en cero. Accuracy y ROI siguen sin denominador y hay cero pares decididos con Pick. Continúa pendiente la primera liquidación real.

## Cinco DNP del partido 21718255 · 13 de diciembre de 2026

El ciclo natural de las 3:30:34 a. m. PR (`hgt62-1797147025360-936abd3b0769`) registró cero intentos de liquidación. El de las 4:00:32 a. m. (`rfnzb-1797148825340-c23828ee84a2`) registró cinco. Ambos terminaron OK con 93 partidos pendientes y cero llamadas del tracker a proveedores.

Supabase registró cinco DNP a las 4:00:27 a. m. para el jugador 1028028501. Las cinco inscripciones corresponden a dos cotizaciones FanDuel de partido completo. Las tres de triples (−104) se capturaron a las 4:30 a. m. del 12 de diciembre, en las posiciones originales 9 de `projection_five`, 10 de `conditions` y 10 de `projection_ten`. Las dos de rebotes (−136) se capturaron a las 8:00 p. m. de ese día, ambas en posición 10, una de `projection_five` y otra de `pct`. El partido estaba programado para las 10:00 p. m. PR del 12 de diciembre.

El box normalizado del jugador registra cero minutos, puntos, rebotes, asistencias y triples. La fuente se capturó a las 2:00:46 a. m. PR del 13 de diciembre, SHA-256 `db6215d5e4b5abdccb125a50b4c80bb62e1836323d60e59a8d2d2f01e182b259`. Las cinco inscripciones quedaron sin acción, con valor estadístico nulo en el tracker.

Al corte había 26,148 pendientes y 781 DNP. El recálculo por posición y por Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero unidades liquidadas, ganadas, perdidas y netas, y cero pares decididos con Pick. Accuracy y ROI siguen sin denominador. Continúa pendiente el primer acierto o fallo verificable.

## Recuperación de la captura prepartido · 12 de diciembre de 2026

El primer ciclo natural posterior al error HTTP 521 terminó OK a las 6:30:36 a. m. de Puerto Rico (`th7hs-1797071425200-138fe245d7da`). Supabase registró cinco inscripciones prepartido. El ciclo de las 7:00:33 a. m. (`wrqjh-1797073225534-094a5f0d0fb5`) también terminó OK y añadió nueve. Cada ciclo informó 52 intentos de captura, cero tarjetas vencidas, cero intentos de liquidación y cero llamadas del tracker a proveedores. La captura volvió a funcionar a las 6:30 a. m. La cantidad de selecciones elegibles que pudieron omitirse a las 6:00 a. m. sigue siendo desconocida.

Al corte de las 7:00 a. m. había 24,327 inscripciones pendientes y 776 DNP. El recálculo por posición original y por Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Las pendientes y los DNP quedaron excluidos. Hubo cero unidades liquidadas, ganadas, perdidas y netas y cero pares decididos con Pick. Accuracy y ROI siguen sin denominador hasta el primer acierto o fallo.

## Fallo de captura prepartido · 12 de diciembre de 2026, 6:00 a. m. PR

A las 5:30 a. m., el ciclo natural `m4n2s-1797067825164-8e3c4c746b94` terminó OK con 52 intentos de captura y cero tarjetas vencidas. Supabase registró 56 inscripciones en esa media hora. El ciclo de las 6:00 a. m. (`qvzdq-1797069625339-02a7d2499730`) informó `PARTIAL_FAILURE` y `freeze: FAILED` a las 6:01:59. En los registros de Supabase, la primera página de la lectura de pronósticos originales de props en `nba_decision_shadow_forecasts_v1` devolvió HTTP 521 para los ocho partidos del corte de las 6:00:25.391. Varias otras rutas también devolvieron 521 durante esa ventana. La causa interna del error sigue sin determinarse.

Desde las 6:00 a. m. hasta la revisión de las 6:09 a. m. hubo cero inscripciones nuevas. Se desconoce cuántas selecciones eran elegibles en ese corte. Ambos ciclos informaron cero intentos de liquidación y cero llamadas del tracker a proveedores. Queda pendiente verificar la recuperación en un ciclo natural posterior.

Al corte había 24,313 inscripciones pendientes y 776 DNP. No se detectaron inscripciones tardías ni duplicados por clave. El recálculo por posición y por Top 1/3/5/7/10 coincidió en los 772 grupos de las seis metodologías. Hubo cero unidades liquidadas, ganadas, perdidas o netas y cero pares decididos con Pick. Accuracy y ROI siguen sin denominador.

## 23 DNP del partido 24975424 · 12 de diciembre de 2026

El ciclo de las 2:30 a. m. de Puerto Rico (`72dhc-1797057025307-2ddd343c82a0`) registró 23 intentos de liquidación. Supabase registró 23 DNP con valor estadístico nulo en ese minuto. El jugador 185 acumuló cinco inscripciones de partido completo y dos del primer cuarto. El jugador 313 acumuló 16 de partido completo. Las 23 inscripciones corresponden a 18 cotizaciones y preceden al inicio programado del 10 de diciembre a las 11:00 p. m. PR.

El box normalizado contiene una fila para cada jugador, ambas con cero minutos, puntos, rebotes, asistencias y triples. La fuente archivada el 11 de diciembre a las 2:00:35 p. m. PR tiene SHA-256 `a2bf77cf716561b2c725c4b75615d6704d491cfe67534f9e22a107c0ed4cd8b1`. El archivo de PBP carece de una captura para ese partido. El box respalda la ausencia de participación durante todo el juego. Las dos inscripciones del primer cuarto quedan sin acción, sin asignarles una estadística del período.

El ciclo de las 3:00 a. m. (`qpntm-1797058825187-644fcebe8dbb`) informó cero intentos de liquidación. Ambos ciclos terminaron OK con cero llamadas del tracker a proveedores. Al corte había 23,937 pendientes y 776 DNP. Las 482 inscripciones nuevas seguían pendientes. El recálculo de posiciones originales y Top 1/3/5/7/10 coincidió en las 772 agrupaciones de las seis metodologías. Hubo cero unidades liquidadas, ganadas, perdidas y netas, y cero pares decididos con Pick. Accuracy y ROI siguen sin denominador. Continúa pendiente el primer acierto o fallo verificable.

## Recuperación de la captura · 2 de diciembre de 2026

El ciclo natural de las 12:30 p. m. PR (`ddl6l-1796229025132-786ff75ce412`) terminó OK a las 12:30:36. Vercel registró 54 intentos de captura, cero tarjetas vencidas y cero llamadas del tracker a proveedores. En la ventana de 12:30 a 12:35 p. m. PR, Supabase registró 54 capturas y nueve inscripciones nuevas. El ciclo informó 40 partidos pendientes y cero intentos de liquidación. Se confirma la recuperación para ese corte. El número de selecciones omitidas al mediodía sigue siendo desconocido.

## Falta de captura al mediodía del 2 de diciembre de 2026

A las 11:30 a. m. PR, el ciclo natural `z4j4s-1796225425189-dee82073308f` terminó OK. Supabase registró 54 capturas y siete inscripciones en ese minuto. El ciclo del mediodía, solicitud `5sgkh-1796227225111-93b658fa566e` del despliegue `dpl_8xLCntzwKrHK2brZ5YXgs8hZws4R`, informó `PARTIAL_FAILURE` y `freeze: FAILED` a las 12:02:46 p. m. PR. En la ventana del mediodía hasta el corte de las 12:09 p. m. faltan capturas e inscripciones nuevas. El log no especifica la causa del fallo de captura. El número de posibles selecciones omitidas es desconocido. Ambos ciclos informaron 40 partidos pendientes, cero intentos de liquidación y cero llamadas del tracker a proveedores.

La investigación posterior identificó la lectura que detuvo la captura. A las 12:01:16.714 p. m. PR, la API de Supabase devolvió HTTP 522 en la primera página de `nba_decision_shadow_forecasts_v1` para los 11 partidos del corte de las 12:00:25.173 p. m. El filtro, el orden y las columnas coinciden con `readSheetOriginals` en el código desplegado. Si esa lectura falla, la función interrumpe la captura antes de escribir los snapshots. Vercel conserva el estado `FAILED` sin el detalle de la excepción. En la misma ventana hubo errores 5xx en otras rutas de Supabase. Los registros permiten atribuir la interrupción inmediata al tiempo de espera en la lectura del archivo, pero no identificar la causa interna del problema de conectividad.

Al corte había 11,551 inscripciones, 446 DNP y 11,105 pendientes con prórroga sin verificar. Hubo cero inscripciones tardías y cero duplicados por clave. La conciliación de posiciones y Tops de las seis metodologías coincidió en las 772 agrupaciones. Hubo cero decisiones, pares decididos con Pick y unidades liquidadas, ganadas, perdidas o netas. Accuracy y ROI siguen sin denominador. Queda pendiente verificar la recuperación en un ciclo natural posterior y el primer acierto o fallo contractual.

## 33 DNP de New York–Chicago · 2 de diciembre de 2026

El ciclo natural de las 4:30 a. m. de Puerto Rico (`2m2pm-1796200225169-6f51f35b03d7`) registró 33 DNP de partido completo para el mismo jugador (ID 202, partido 21718229). El box normalizado contiene una fila del jugador, con cero minutos y cero puntos, rebotes, asistencias y triples. El box se archivó a las 12:00:42 a. m. PR con SHA-256 `2b94c80c94106010d50e295be5fb8c510c034440528b2634f6e7963237ddccc3`. Los dos últimos recibos de calendario anteriores a la liquidación coinciden en el marcador final, New York 117–123 Chicago. El más reciente es `fb440897b8274831f2e1e3f720bfcc4e06be4b2f1eabbb44ae23258404dbc095`.

Las 33 inscripciones corresponden a nueve cotizaciones, ocho mercados y cuatro metodologías. Las tarjetas congeladas coinciden en partido, cotización, lado, línea y cuota. Todas estaban vigentes al inscribirse. La última inscripción fue a las 11:00:34 a. m. PR del 1 de diciembre, antes del inicio de las 9:00 p. m. Cada DNP conserva valor estadístico nulo. El siguiente ciclo natural, a las 5:00 a. m. PR (`km2tg-1796202025396-b56e89cd7b68`), terminó con cero intentos de liquidación. Ambos ciclos terminaron OK y reportaron cero llamadas del tracker a proveedores.

Al corte del 2 de diciembre a las 5:03 a. m. PR había 11,264 inscripciones, 446 DNP y 10,818 pendientes. Cero inscripciones tardías o duplicadas por clave. El recálculo desde las posiciones originales 1–10 y los Top 1/3/5/7/10 coincidió en las 736 agrupaciones acumuladas de las seis metodologías. Hubo cero decisiones y cero pares decididos con Pick. Las unidades liquidadas, ganadas, perdidas y netas fueron cero. Accuracy y ROI siguen sin denominador. Queda pendiente el primer acierto o fallo contractual.

## 27 DNP de la jornada del 1 de diciembre de 2026

El ciclo natural de las 11:00 p. m. PR (`jgw4k-1796180425089-d27bed060333`) procesó 27 inscripciones de partido completo del jugador 192 en el partido 21718226. El box normalizado contiene una fila del jugador con cero minutos y cero puntos, rebotes, asistencias y triples. La fuente se archivó a las 10:30:33 p. m. PR con SHA-256 `373bf1a9f8b0542e8c929b1f0650cdff1ab743548b01e334dcc373dc873518e2`. Las 27 liquidaciones tienen valor estadístico nulo. Son 11 cotizaciones, ocho mercados y cuatro metodologías. La última inscripción del grupo se registró a las 12:00:32 p. m. PR, antes del inicio archivado de las 8:00 p. m.

A las 11:08 p. m. PR había 10,325 inscripciones, 413 DNP y 9,912 pendientes. El recálculo desde las posiciones originales coincidió en los 736 grupos acumulados de las seis metodologías. Cero inscripciones tardías o duplicadas por clave de inscripción, cero decisiones, cero pares decididos con Pick y cero unidades liquidadas. Las ganancias, pérdidas y unidades netas carecen de movimientos. Accuracy y ROI siguen sin denominador. Los ciclos de las 10:30 y 11:00 p. m. terminaron OK con cero llamadas del tracker a proveedores. Sigue pendiente el primer acierto o fallo contractual.

## Nueve DNP de Sacramento–Minnesota · 30 de noviembre de 2026

El ciclo natural de las 5:30 a. m. PR (`8hm69-1796031025363-b61321335612`) registró nueve DNP del jugador 268, de Sacramento, en el partido 21718218 del 29 de noviembre. El box normalizado contiene una sola fila del jugador con cero minutos. La fuente se archivó a las 2:00:40 a. m. PR con SHA-256 `3be556e65ca02f8317753b2300b35b5e97f30ce880ec98e866cc828d89c1e862`. El calendario anterior a la liquidación confirma el final Sacramento 98–116 Minnesota (recibo `36fb587c8860fc1f5774d7c9741df13a05755cf18964d97cb21be3819d1547da`).

Las nueve inscripciones conservaron posición, metodología, línea y cuota prepartido vigentes en su captura. Corresponden a seis cotizaciones repartidas entre rebotes (2 inscripciones), puntos + asistencias (2), puntos + rebotes (1), PRA (2) y rebotes + asistencias (2). Los nueve valores liquidados son nulos por falta de participación.

Al corte de las 6:05 a. m. PR había 7,065 inscripciones, 210 DNP y 6,855 pendientes. El recálculo de posiciones y Tops coincidió en las 736 agrupaciones de las seis metodologías. Las unidades liquidadas, ganadas, perdidas y netas sumaron cero, al igual que los pares decididos con Pick. Accuracy y ROI siguen sin denominador. El siguiente ciclo natural, a las 6:00 a. m., terminó OK con cero intentos de liquidación. Sigue pendiente el primer acierto o fallo contractual.

## Primeros DNP de la jornada del 29 de noviembre de 2026

El box archivado a las 8:30:36 p. m. de Puerto Rico para Utah 112–105 Phoenix (21718211) contiene 35 filas y una sola de Svi Mykhailiuk (338), con cero minutos explícitos. Dos recibos de calendario anteriores a la liquidación coinciden en el marcador final. El más reciente fue `3856a34c9f44ed4f50419801af13cc6e95b8645ad1b1b8143d803bbb373199d4`. El ciclo natural de las 9:30 p. m. (`gjz6r-1796002225190-5e4fa2bc22e3`) registró cinco DNP con valor estadístico nulo.

Las cinco inscripciones conservan su tarjeta y posición originales. Se registraron a las 2:30 a. m. con cuota vigente, antes del inicio de las 6:00 p. m. Cuatro corresponden a más de 1.5 triples a −194 (posición 3 en gap/triples y pct/triples, 9 en projection_five/triples y pct/general). Una corresponde a más de 9.5 puntos a −118 (posición 7 en projection_five/puntos). Son dos cotizaciones de partido completo y un solo jugador.

Al corte de las 10:01 p. m. PR, las 5,926 inscripciones acumulaban 201 DNP y 5,725 pendientes. Hubo cero inscripciones tardías o duplicadas dentro de su estrategia. El recálculo coincidió en las 736 agrupaciones de posiciones y Tops de las seis metodologías. Hubo cero pares decididos con Pick y cero unidades liquidadas, ganadas, perdidas o netas. Accuracy y ROI siguen sin denominador. Continúa pendiente la primera decisión contractual con exposición.

## Recuperación del box de LaMelo Ball · 29 de noviembre, 3:08 p. m. PR

El box del partido 21718198 del 27 de noviembre, archivado el 29 a las 2:00:57 p. m. PR, contiene una sola fila de LaMelo Ball (3547239). Registra cero minutos y marcador final de 109 local y 114 visitante. El registro normalizado confirma cero minutos (SHA-256 de la fuente `ebff787bd78a6f7e1b63c06947339e0f2074c7e72fc7dfa363c9594cb4fa1d0a`). La ejecución natural de las 2:30 p. m. PR (`vnqgd-1795977025131-99ed90cf96ad`) registró 11 DNP del jugador, diez de partido completo y uno de primer cuarto. La ausencia durante todo el encuentro acredita también la ausencia en Q1. Las once liquidaciones conservan un valor estadístico nulo.

Al corte había 5,205 inscripciones prepartido, 196 DNP y 5,009 pendientes. Los pendientes eran 1,971 del día 27, 1,923 del 28 y 1,115 del 29. El recálculo a partir de las posiciones originales coincidió en las 736 agrupaciones de posiciones y Tops de las seis metodologías. Hubo cero decisiones, unidades liquidadas, ganadas, perdidas o netas y pares con Pick. Accuracy y ROI siguen sin denominador. El siguiente ciclo de las 3:00 p. m. PR terminó OK con cero intentos de liquidación. Sigue pendiente el primer acierto o fallo con exposición real.

## DNP de Moussa Diabaté · corte del 29 de noviembre a las 12:08 a. m. PR

La ejecución natural del 28 a las 11:30:29 p. m. PR (solicitud `v7wzp-1795923025386-1b614b13c55d`) registró 23 inscripciones sin acción del partido Brooklyn 118–116 Charlotte (21718205). Corresponden a un solo jugador, Moussa Diabaté (38017725), en 11 combinaciones de mercado, lado y línea de partido completo. El box archivado a las 10:00:30 p. m. PR del 28 identifica una sola fila del jugador con cero minutos. Se reprodujeron los 23 DNP sobre las tarjetas prepartido originales con el box y el calendario disponibles antes de la liquidación (recibo `d3e273ea082e3536bf6dea9982ee7f3b65230f03c67a0776abbaa94b08a5f3eb`).

Las 4,090 inscripciones se registraron antes del inicio. Acumulan 138 DNP y 3,952 pendientes. Las 736 agrupaciones por posiciones y Tops de las seis metodologías coincidieron con el recálculo independiente. Hay cero unidades liquidadas, ganadas, perdidas o netas y cero pares con Pick. Accuracy y ROI siguen sin denominador. Continúa pendiente el primer acierto o fallo.

## Primer lote de DNP de la jornada del 28 de noviembre

A las 11:00:27 p. m. PR del 28, la ejecución natural `8cjfz-1795921225071-6bab1de97bd1` registró 99 liquidaciones DNP de partido completo para Orlando 116–91 Washington (21718204). El box individual archivado a las 8:30:32 p. m. PR contiene una sola fila por jugador y cero minutos explícitos para Anthony Davis y Anthony Black. Se reprodujo el resultado DNP de las 99 inscripciones con el verificador y el calendario disponibles antes de la primera liquidación del lote (recibo `d3e273ea082e3536bf6dea9982ee7f3b65230f03c67a0776abbaa94b08a5f3eb`). El valor de liquidación está vacío en las 99 filas.

Al corte de las 11:01 p. m. PR, las 4,090 inscripciones acumulaban 115 DNP y 3,975 pendientes. Todas se registraron antes del inicio. Las seis metodologías coincidieron con el recálculo independiente de las 736 agrupaciones por posición y Tops acumulados. Cero decisiones, unidades liquidadas, ganadas, perdidas o netas y pares con Pick. Accuracy y ROI siguen sin denominador. Continúa pendiente el primer acierto o fallo conciliado.

## Recuperación del box de New Orleans–LA Clippers · 28 de noviembre, 8:10 p. m. PR

El box individual del partido 21718202 se archivó a las 8:00:41 p. m. PR del 28. El verificador de producción aceptó el box de 36 participaciones y el final de New Orleans 105–104 LA Clippers (recibo de calendario `e47f4549c6ab335da5cc6284d6a5cbe60a34ba2d1aa10b808186ab4edb335628`). De las 82 inscripciones del partido, 80 de partido completo ya tienen todos sus componentes estadísticos verificados. Las otras dos corresponden a puntos de Q1 y requieren jugada a jugada. El cotejo utilizó la identidad del jugador y el mercado congelado, sin comparar el valor final con la línea.

De las 1,986 pendientes del día 27, ahora 1,593 tienen evidencia deportiva suficiente (1,574 de partido completo y 19 de Q1). Las 393 restantes se reparten entre 378 sin box y 15 sin jugada a jugada de Q1. Sigue pendiente acreditar la equivalencia contractual regional. A este corte, las únicas 16 liquidaciones del tracker eran DNP. Las 736 agrupaciones acumuladas por metodología, alcance, banda y posición o Top coincidieron con el recálculo independiente. Cero inscripciones tardías, decisiones, unidades liquidadas o pares con Pick. Las ejecuciones naturales de las 7:30 y 8:00 p. m. PR terminaron en estado OK.

## Cobertura de estadísticas finales del 27 de noviembre

El cotejo del 28 a las 4:05 p. m. PR separó la regla contractual del resultado deportivo. Para las 1,986 inscripciones pendientes del 27 se releyeron los dos últimos recibos de calendario disponibles al corte de las 3:35 p. m., los boxes por partido y el PBP por período. Se aplicaron latestArchivedFinal, verifiedArchivedPlayerFinal y reconcilePeriods. La comprobación contó estadísticas disponibles sin comparar sus valores con las líneas.

| Evidencia deportiva | Inscripciones pendientes |
|---|---:|
| Estadística de partido completo verificada | 1,494 |
| Puntos de Q1 y participación en el período conciliados | 19 |
| Falta el box individual | 460 |
| Hay box, falta el PBP requerido para Q1 | 13 |
| Total | 1,986 |

Las 460 sin box corresponden a los partidos 21718198 (204), 21718202 (82) y 21718203 (174). Las 13 con box pero sin PBP corresponden a 21718200 (6) y 21718201 (7). Las 1,513 con estadística suficiente conservan el bloqueo contractual. El proveedor identifica a FanDuel y conserva la cuota, pero falta demostrar la oferta específica de Puerto Rico y las reglas vigentes al corte.

A las 4:05 p. m. había 3,592 capturas y 3,346 inscripciones. Las 16 liquidaciones DNP seguían siendo las únicas. Permanecían 3,330 pendientes, 1,986 del 27 y 1,344 del 28. Todas tenían OT sin verificar. Cero inscripciones tardías y cero originales de Pick emparejados. En 46,474 grupos de rendimiento se comprobaron cero decisiones, unidades liquidadas, ganancias, pérdidas, unidades netas o pares. Accuracy y ROI carecían de denominador. El recibo natural de las 4:00 p. m., xfjww-1795896025107-4134d4e37221, registró estado OK, 52 capturas intentadas, once partidos pendientes y cero liquidaciones intentadas. Continúa pendiente la primera decisión real con exposición.

## Auditoría del 28 de noviembre, corte de las 3:35 p. m. PR

3,540 capturas y 3,300 inscripciones en el corte comunicado. El cruce independiente encontró 2,002 inscripciones del 27 y 1,298 del 28, cero inscripciones tardías y cero aciertos o fallos. El 27 tiene 16 DNP y 1,986 pendientes. Las dos liquidaciones posteriores al primer lote corresponden a Kyrie Irving (228), partido 21718199, una de triples y otra de rebotes. El box final recibido a las 02:00:39 PR registra cero minutos y cero en ambas estadísticas. El primer registro de este segundo lote es de las 02:30:26 PR. Las 16 filas DNP se excluyen del denominador y de las unidades liquidadas.

Las 1,986 pendientes remiten a 1,053 cuotas FanDuel en el archivo de BALLDONTLIE. Todas tienen precio regional sin verificar y OT sin verificar. Corresponden a 1,942 inscripciones FT y 44 Q1. En 460 falta una fila coincidente de box de jugador/partido. La certificación posterior requiere demostrar la oferta regional exacta y sus reglas vigentes con evidencia independiente del desenlace. Conservamos la inscripción y su posición. Continúa el seguimiento de la primera decisión con estadística final.

## Primeras liquidaciones por falta de participación · 28 de noviembre de 2026

Horas de Puerto Rico. El ciclo natural de las 00:30, solicitud Vercel `p49dw-1795840225169-007fc79d9474`, registró 14 liquidaciones por DNP. Corresponden a tres contratos de Dean Wade (jugador 666940) en Philadelphia–Indiana (21718195). El calendario archivado a las 00:30:26 del día 28 confirmó el final 111–87. El box final capturado el 27 a las 23:00:38 contiene una única fila del jugador (49658871), con minutos explícitos «0» y contadores individuales en cero. No consta un motivo clínico o técnico. El PBP archivado contiene 485 jugadas, 115 del primer cuarto, sin mención de Wade. La evidencia de participación procede del box final.

La primera liquidación se registró a las 00:30:27.508452 del día 28. El contrato era menos de 1.5 triples de partido completo a −275, posición original 3 del ranking general por brecha porcentual (`pct`), inscrito el día 27 a las 05:00:32.163422 antes del inicio de las 20:30. Su recibo de cuota es `aa460df96b5a12625288f52a8aaf16d3ba8b9caf78a64f452e67debbeeb23779`. Se verificaron los 14 recibos en la posición de su captura original. Diez inscripciones corresponden a ese contrato de triples, dos a más de 4.5 rebotes de partido completo a −106 y dos a más de 0.5 puntos del primer cuarto a +100. En los 14 casos el valor liquidado es nulo. El DNP abarca la participación en el partido completo, incluido el contrato del primer cuarto.

| Metodología | Inscripciones | DNP | Posiciones originales con DNP |
|---|---:|---:|---|
| Frecuencia (`rate`) | 516 | 2 | 3 |
| Brecha (`gap`) | 521 | 2 | 3 |
| Brecha porcentual (`pct`) | 478 | 4 | 1, 3 |
| Condiciones (`conditions`) | 574 | 2 | 3 |
| Proyección L5 | 172 | 2 | 1, 9 |
| Proyección L10 | 174 | 2 | 1, 10 |

Al revisar el ciclo de la 01:00, las 2,435 inscripciones incluían 2,421 pendientes. El recálculo desde inscripciones y liquidaciones coincidió con las 736 agrupaciones acumuladas por metodología, alcance, banda y posición individual o Top 1/3/5/7/10. Las 42,833 filas de rendimiento presentaron cero decisiones, cero unidades ganadas, perdidas, netas y liquidadas, y cero pares con Pick. Accuracy y ROI carecen de denominador en cada metodología. Las inscripciones repetidas entre estrategias corresponden a muestras separadas.

Sigue pendiente la primera decisión con estadística individual verificable para comprobar un acierto o fallo, su exposición y el ROI. La comparación monetaria con Pick requiere además un original prepartido equivalente y con cuota. El seguimiento automático sigue abierto.

## Primera inscripción prepartido · 27 de noviembre de 2026

Horas de Puerto Rico. El primer lote se registró a las 02:30:34.558323 con diez posiciones simultáneas del ranking general por frecuencia (`rate`, banda −250 o mejor). La primera tarjeta del lote fue el jugador ID 15 de MIA–NYK, partido 21718193, más de 11.5 rebotes a −132 en FanDuel. El calendario archivado a las 02:30:26 fijaba el inicio para las 20:00 del mismo día. La cuota prepartido se recibió a las 02:00:34 y seguía vigente durante la inscripción. El archivo confirma el identificador, el lado y la línea. La cotización carece de nombre, verificación regional de precio y regla confirmada de prórroga.

- Captura `36357af502691236f6793c86825752695df18a6fd80b0794fd0d5558cf96c995`. Cotización `99175d991ee42938f04b279ea931b0bb7f3293d8494324583308bbef7e054403`. Calendario `ceeff56975b5e5abf3d8c7a96245f96b76835355c069295e1cb7e0c39ab6c794`.
- Vercel registró `OK` a las 02:30:34 (`q8q67-1795761025231-258200da8476`) y 03:00:31 (`6s2jl-1795762825620-5824dde2f6c0`). Cada ejecución informó 52 intentos de captura, cero vencimientos y cero llamadas del tracker a proveedores.
- Al corte de las 03:04, Supabase contenía 104 capturas, 725 inscripciones de cuatro partidos y 232 identificadores de cuota distintos. Las 725 coincidieron con la cuota archivada en jugador, partido, mercado, lado, línea y precio, y con la tarjeta en su posición y metodología originales. Todas entraron antes del inicio y dentro de la vigencia de la cuota. Hubo cero contratos repetidos dentro de la misma jornada, metodología, alcance y banda.
- Inscripciones por metodología: `rate` 158, `gap` 151, `pct` 154, `conditions` 159, `projection_five` 52 y `projection_ten` 51. Los alcances y métodos pueden compartir contratos. La posición pertenece al primer ingreso de cada contrato dentro de su estrategia y puede repetirse durante la jornada.
- Las 725 inscripciones seguían pendientes. La vista de la cola de liquidación, que exige que haya pasado la hora de inicio, tenía cero filas. En las 29 540 filas de rendimiento, todos los contratos estaban pendientes, con cero decisiones, pares liquidados y unidades ganadas, perdidas, netas o liquidadas. Accuracy y ROI eran nulos en todas las posiciones y Tops. Sigue pendiente la conciliación de la primera liquidación real, así como el recálculo con resultados y la comparación con Pick cuando existan pares equivalentes.

## Control operativo del 26 de noviembre de 2026

| Hora de Puerto Rico | Solicitud de Vercel | Resultado |
|---|---|---|
| 25-nov 23:30:32 | fg4dg-1795663825792-b607478655a9 | NBA_SHEET_TICK OK |
| 26-nov 00:00:26 | pnwcg-1795665625360-b2d90f9181ec | NBA_SHEET_TICK OK |

En ambas ejecuciones naturales del GET de producción hubo cero contratos intentados o vencidos, cero partidos pendientes, cero liquidaciones intentadas y cero llamadas del tracker a proveedores. El segundo recibo procede del despliegue dpl_2PNU6pnFaUWde87WWJcP2RavxYcA. Supabase a las 00:04:12 PR tenía cero capturas, inscripciones, liquidaciones y filas de rendimiento.

El seguimiento permanece abierto. Para cerrarlo, cotejar la primera captura elegible con su inicio, primera posición, metodología y precio; la primera liquidación con la estadística individual verificada; y las vistas de posiciones y Top acumulados con una recomputación de unidades, ROI, accuracy y denominadores por estrategia. Una muestra vacía no permite validar esa contabilidad prospectiva. El [roadmap NHL](NHL_CHEAT_SHEETS_ROADMAP.md) ya está en main; la propuesta definitiva aguarda ese cierre.


## Publicación y activación · 25 de noviembre, después de las 11 p. m. de Puerto Rico

PR #408 fusionado en `5410211f38edb007ce5cf7a5ce4e1738fcc6217c`. Ocho controles pasaron en el candidato `c1b603375ba8a84ebd05ff0f53819f2f23d1983b`. La única migración ejecutada durante la reanudación fue 202611260903_nba_sheet_view_acl.sql, registrada en producción como nba_sheet_view_acl, versión 20261126030845. El catálogo confirmó exclusivamente SELECT sin grant option para service_role en las cuatro vistas, security_invoker=true y ausencia de acceso para PUBLIC, anon y authenticated. La migración también comprueba privilegios por columna. En PostgreSQL aislado se reprodujeron los defaults de producción y una membresía con TRIGGER que la migración rechazó. Pasaron las suites de inscripción, liquidación, reintento, unidades, pares y ACL.

Vercel producción READY, primero con escritor apagado y luego con NBA_CHEAT_TRACKER_ENABLED=true sólo en producción. Despliegue activo al validar: `dpl_FeqbN2kyZa5Kw2EwxaMfzy1KhNSX`. Se verificó el enlace del Decision Board, la portada, el análisis y el tracker. Las tres páginas privadas activadas devolvieron HTTP 200; el tracker consultó su vista y mostró ausencia de observaciones. Reversión del escritor: retirar la bandera y redesplegar el mismo código, preservando registros, migraciones y protecciones de acceso.

Al activarse el escritor habían pasado las horas de inicio de los nueve partidos de la jornada, incluidos los dos últimos a las 11 p. m. PR. Cero snapshots, entradas y liquidaciones al corte. El contador de muestra vacía no es accuracy de cero. Seguimiento horario temporal de las dos primeras ejecuciones naturales y la primera liquidación disponible, con logs NBA_SHEET_TICK y relectura del archivo. Hasta observarlas, no certificar éxito del cron ni resultados prospectivos.

### Investigación con archivos existentes

En el corte de las 10:09 p. m. PR, los 94 recibos del rango −251 a −650 de los ocho mercados en los dos juegos finales tenían contrato de hito sin verificar y OT desconocida. Mantenerlos excluidos. Para reconsiderar, exigir equivalencia de umbral, período, OT, participación, precio y liquidación por contrato. No inferir reglas de una línea Over parecida.

Una consulta descriptiva de los 25 jugadores con precio estricto estándar de esos dos juegos identificó a los 25 por la última afiliación de equipo archivada y compatible con el partido; el campo de equipo en los propios recibos no permitió ese enlace. Con corte anterior al juego y temporada 2026 observada, 13 tenían al menos una aparición contra ese equipo y ninguno alcanzaba dos. La muestra cuenta jugadores y no es el denominador de los 330 contratos del informe anterior.

La captura previa incluía cinco titulares esperados por equipo y, entre los cuatro equipos, 15 registros Out y 4 Questionable. Para los 25 jugadores, 20 figuraban como titulares esperados. Ninguno de esos titulares tenía una observación defensiva archivada contra los titulares esperados del contrario bajo los filtros de temporada y corte; se comparó únicamente esa intersección. El archivo global sí contenía 6,330 observaciones con tiempo positivo en 67 juegos. Un reporte de lesiones no certifica automáticamente a los jugadores disponibles. Permanecen pendientes la cobertura de suplentes y la conciliación de períodos donde falten componentes individuales. Conservar el mínimo de muestra y la distinción entre rival posicional y defensor observado.

Para NHL: inventariar las fuentes internas equivalentes y las exclusivas del Site, validar reglas de OT/participación de porteros y probar por contrato las protecciones de liquidación y permisos antes de reutilizar la presentación. La validación operativa NBA precede al desarrollo NHL.


## Reanudación controlada · cuarta migración

La migración 202611260903_nba_sheet_view_acl limita los permisos a las cuatro vistas identificadas. El control exige SELECT sin delegación para service_role, ausencia de permisos efectivos por tabla y columna para anon y authenticated, y security_invoker. La prueba reproduce los privilegios predeterminados de producción y comprueba un permiso heredado mediante membresía; ejecutar este control en cada futuro tracker deportivo. Continuar con la lectura de catálogo antes de fusionar y activar. Los estados siguientes describen el corte anterior a esta corrección.


25 de noviembre de 2026, 10:52 p. m. en Puerto Rico. Candidato del PR #408: `40c7141fc4a44142aabb9d5dee865f47ea4b26ff`. GitHub reportó ocho controles aprobados, PR abierto y compatible con main. La publicación se detuvo antes de la fusión y del despliegue de la aplicación.

## Migraciones aplicadas con el escritor apagado

| Archivo en Git | Versión registrada en Supabase |
|---|---|
| 202611240901_nba_cheat_snapshots.sql | 20261126025156 |
| 202611260901_nba_sheet_tracker_guard.sql | 20261126025211 |
| 202611260902_nba_sheet_performance.sql | 20261126025212 |

Los identificadores del registro de Supabase corresponden al momento de aplicación. Para reanudar, cotejar el nombre y la versión aplicada antes de programar cualquier migración adicional. Las tres tablas tenían cero filas. Los triggers nba_sheet_clock_v1, nba_sheet_enroll y nba_sheet_grade_guard estaban habilitados. Se comprobó la clave única por estrategia y contrato y la clave primaria por snapshot y recibo. Las pruebas de inserción y reintento corresponden a PostgreSQL aislado.

## Bloqueo de permisos

Las tres tablas tienen RLS. El rol service_role tiene SELECT e INSERT en snapshots y grades y sólo SELECT en entries. anon y authenticated carecen de lectura y escritura en las siete relaciones revisadas. Las cuatro vistas usan security_invoker. En nba_sheet_accuracy_v1, nba_sheet_performance_v1, nba_sheet_pending_v1 y nba_sheet_pending_games_v1, has_table_privilege confirma SELECT, TRUNCATE, REFERENCES, TRIGGER y MAINTAIN para service_role. El catálogo de privilegios predeterminados de postgres en public concede esos cuatro privilegios adicionales. Las migraciones de vistas revocan permisos públicos, pero conservan los privilegios predeterminados de service_role. El permiso TRIGGER contradice el contrato de sólo lectura. Un privilegio catalogado en una vista ordinaria no demuestra que todas esas operaciones sean ejecutables sobre sus tablas.

Preparar una corrección aditiva limitada a las cuatro vistas, revocando los privilegios de service_role y concediendo únicamente SELECT. Verificar primero en una base aislada que reproduzca los privilegios predeterminados de producción, luego volver a leer todos los permisos efectivos en producción tras autorización. Mantener la bandera de escritura apagada hasta completar el control. Conservar las tablas y el historial durante la pausa.

## Validación y continuidad

La fusión, el despliegue y las visitas de validación en producción, los dos ticks, la primera liquidación y el informe real por posición siguen pendientes. No hay accuracy ni ROI prospectivos que publicar. Las investigaciones sobre hitos, rivales, disponibilidad y períodos quedan pendientes al detener la publicación.

Para NHL y futuros deportes, el tracker debe congelar una selección prepartido por estrategia, liquidar únicamente componentes individuales verificados y mantener los pendientes fuera de decisiones, unidades y pares. Reutilizar presentación, inscripción y reportes. Antes del desarrollo NHL, inventariar fuentes archivadas de Pick para identidad, mercado, tiempo reglamentario, prórroga, participación y porteros; mapear funciones exclusivas del Site a esas fuentes; demostrar equivalencia, controles de acceso y paridad por contrato en una muestra aislada. El retiro de la dependencia requiere captura y liquidación autónomas verificadas en Pick. Registros personales y Sites quedan fuera de esta fase.
