# Ensayos de NCAAF

La validación de ESPN distingue el descriptor global de la temporada y el tipo de cada encuentro de la petición de temporada regular. La prueba de la rama lee las conferencias, los calendarios y cuatro bowls, con límite de solicitudes. Sus salidas son agregadas. Las referencias provisionales y los conflictos conservan la validación existente.

Con Node 24, ejecutar `node research/e4/replay.mjs archivo-privado.json` para regenerar tres pronósticos de una captura prepartido y contrastarlos con el original y el final. El precio propio de un total por equipo es independiente de la línea del partido. Los mercados sin precio conservan el error numérico.

La consulta weekly-input.sql usa el último calendario completo conocido antes del lunes de la semana ISO correspondiente. El ejecutor semanal y la consulta están aislados. Un corte antiguo debe quedar identificado en el perfil.

La ejecución aislada 52982315581 verificó 138/138 equipos, 11 conferencias, 902 finales regulares, cero errores y conflictos. Los cuatro bowls consultados por separado seguían programados. El perfil semanal W49 se reprodujo exactamente antes de reconstruir W53 con un archivo completo disponible al corte del lunes. La reconstrucción usa 901 encuentros y tiene 1,802 observaciones; no acredita un perfil congelado en vivo el lunes. El juego de prueba regeneró ML, margen y total y reprodujo tres resultados originales.
