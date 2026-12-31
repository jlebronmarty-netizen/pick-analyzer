## Fase I · 31 de diciembre de 2026 · Puerto Rico

**Decisión.** Conservar la fórmula de asistencias para un piloto privado. Las ganancias proceden de pocas fechas y no prueban una ventaja frente al precio del mercado. El componente con mayor urgencia operacional es la recuperación de resultados de tenis de mesa. Ninguna estrategia cambia a oficial.

### I1–I2 · NCAAB, alcance y presupuesto

Se ensayó una conexión completa entre dos procesos independientes y una base PostgreSQL 17 nueva. El supervisor, que conserva la conexión, pasa una capacidad temporal de un solo ciclo al trabajador por tubería privada. El trabajador se ejecutó con entorno vacío. Las peticiones se parametrizan y se limitan a registro, reclamación, exclusión, congelación, historial acotado, auditoría y cierre. El ID de origen identifica el ciclo y la clave primaria de recibo evita una segunda congelación. El límite del ensayo es de 250 solicitudes y el plazo configurable, hasta diez minutos. El diario privado persiste fecha, operación, ciclo, identificador y decisión sin conservar el secreto.

Se admitieron cinco operaciones, se rechazaron cinco peticiones por ciclo incorrecto, operación desconocida, credencial inválida, repetición y revocación. Otra prueba rechazó la capacidad exactamente al vencer. La cuota original de −125 permaneció intacta. La recuperación independiente H tras perder la primera ejecución tardó 21.31 segundos. El nuevo ensayo verifica el transporte, no es una medición de un ciclo natural. La separación de contenedores/identidades del sistema operativo y la conexión de producción siguen pendientes; ejecutar dos procesos bajo un mismo usuario de desarrollo no certifica aislamiento frente a un trabajador comprometido. Las 45 funciones accesibles a PUBLIC siguen intactas. El recuperador no recibe clave administrativa, service_role ni credencial de base.

| Alternativa | Componente con costo conocido | Costo máximo total acreditado | Dependencia |
|---|---|---|---|
| Compilación elástica nueva | Historial H de $0.03–0.30 por compilación | Sin acreditar | Máquina elástica y facturación del proyecto compartido |
| Compilación preconstruida en equipo local o runner estándar | $0 incremental del runner estándar del repositorio público; verifica la modalidad por repositorio | Sin acreditar para entrega y tráfico completo | Desplegar salida precompilada requiere un canal autenticado y compatible |
| Próximo despliegue ordinario | Puede evitar una compilación adicional | Sin acreditar el incremento total | Commit ordinario identificable, costo ya cubierto y solo NCAAB como diferencia del piloto |
| Un supervisor efímero ya incluido | Un ciclo, vida de credencial ≤600 s, sin horario recurrente | Sin acreditar en la cuenta real | Identidad privada y conectividad del supervisor separadas del trabajador |

El ensayo utilizó la infraestructura de desarrollo. No se inició una compilación facturable ni se publicó el piloto. La cuenta histórica sí muestra cargos de compilación. Un límite de consumo global tiene otro alcance y no se configuró. Si el usuario ya dispone de un supervisor privado incluido con acceso de red a la base, la decisión es identificar ese entorno y provisionar allí la identidad limitada del gateway. No se requiere aumentar el presupuesto. Verificar techo del despliegue ordinario y transporte real antes de armar un único ciclo. Retirar capacidad al cierre y preservar originales y diario. Fuentes: https://docs.github.com/en/actions/concepts/billing-and-usage · https://vercel.com/docs/deployments · https://vercel.com/docs/spend-management .

### I3 · Auditoría matemática en los once deportes

| Deporte | Qué se verificó | Resultado y límite |
|---|---|---|
| NBA | V2 desplegado, registros privados de forecasts y judgments, rama G de props, comparación de EV, rankings por captura | En V2, 91/1,065 totales fraccionarios tenían residuos positivos de 2.78e−17 a 5.55e−17. Cero diferencias en EV a seis decimales, cero cambios de signo y cero liquidaciones PUSH. Se fuerza cero exacto en desarrollo. Separadamente G tuvo 438 ofertas afectadas por recentrado continuo. La corrección G produjo cambios de signo en filas de modelos individuales. En el combinado, mismo conjunto Top 1/3/5/7/10/25/50 por EV en 541 capturas AST y 544 REB. |
| NHL | Historial de dos probabilidades y comprobación de pares en el código | 384 pares cerraron dentro de 0.00001. En el núcleo investigado la brecha de goles y el EV monetario tienen semánticas separadas. |
| MLB | Distribución discreta binomial negativa, reparto del empate reglamentario para ML, normalización de resultados | Distribución reglamentaria y dos lados finales suman uno. Endurecida en desarrollo la lectura numérica: espacios y arrays no deben convertirse en el resultado cero. Alcance histórico de esos formatos no establecido. |
| NFL | Elo compartido, registro temporal y ruta NFL con artefacto de calibración distinto | 136 registros del archivo compartido. Tres observaciones antes de inicio eran alertas legítimas de identidad. Se preservan en revisión. El ajuste temporal impide que un marcador adelantado o conocido después del corte liquide el partido. |
| NCAAB | Calibración con historia anterior y dos probabilidades originales | 1,966/1,966 pares dentro de tolerancia. Medir rentabilidad del piloto exige conservar cuotas originales. |
| NCAAF | Normal del margen /17 y complemento; MO con proyección continua de puntos | 229 probabilidades ML dentro de rango. La media de total no aporta por sí sola masa de push ni distribución de cuota. |
| Fútbol | Poisson discreta truncada y normalizada. 1X2, totales 2.5 y ambos anotan | Tres resultados del 1X2 exhaustivos. El empate deportivo es una selección ganadora del 1X2. 72 probabilidades por cada uno de los dos mercados archivados, ninguna fuera de rango. |
| Tenis | Elo compartido ATP/WTA y confirmación temporal | Motor de dos lados. Sin filas ATP/WTA en el ledger consultado para medir incidencia económica. Verificar retiro por casa antes de calcular unidades. |
| Tenis de mesa | ML, paridad de sets y total numérico | 3,342 probabilidades ML y 3,342 de paridad dentro de rango. Igualdad con línea entera se separa de falta de línea. Paridad de puntos, paridad de sets y ganador son variables diferentes. |
| UFC | Elo con draw, no contest y ganador; dos probabilidades del archivo | 65/65 pares dentro de tolerancia. Elo puede puntuar un draw con 0.5 en entrenamiento. Ello no determina cómo liquida el operador. |
| BSN | Elo compartido y reglas de liquidación con precio congelado | Cierre algebraico binario; sin una muestra BSN del archivo compartido para verificar ROI. |

Las pruebas incluyen 112 comprobaciones de suma, 968 combinaciones de líneas fraccionarias con cero exacto, líneas enteras, contratos sin empate, devoluciones, precios negativos/positivos, EV y sensibilidad. Las 240 aserciones de EV independientes de H siguen pasando. Un empate deportivo puede ser una tercera selección; un push devuelve la unidad y tiene probabilidad ligada a una línea; una anulación devuelve el importe por una regla del contrato. Las comparaciones al operador con margen tienen ese rótulo. No se acredita ausencia global de errores en cada versión legada ni en campos ausentes.

### I4–I5 · De dónde salen las +6.04 unidades

762 decisiones evaluables del modelo de asistencias; 204 selecciones EV+ con resultado en 63 partidos y 12 fechas de captura en PR. Se reprodujo el beneficio al centavo con la pendiente de calibración congelada de H. Una unidad fija por selección, cuota media decimal 2.1205. Aciertos 100 y fallos 104. El promedio de probabilidades de equilibrio por precio fue 47.34%. Con cuotas distintas, ese promedio no es el umbral exacto de ROI de todo el portafolio.

| Corte | Selecciones | Unidades | ROI |
|---|---:|---:|---:|
| Todas | 204 | +6.04 | +2.96% |
| Over | 115 | +6.67 | +5.80% |
| Under | 89 | −0.63 | −0.71% |
| Cuotas positivas distintas de +100 | 156 | −4.86 | −3.12% |
| +100 | 14 | 0.00 | 0.00% |
| −101 a −150 | 34 | +10.90 | +32.07% |
| Sin el 21 de diciembre | 178 | −8.86 | −4.98% |
| Sin las tres mejores fechas | 131 | −25.58 | −19.53% |
| Sin el mejor jugador | 199 | +0.36 | +0.18% |
| Sin el mejor partido | 199 | +0.86 | +0.43% |

En la línea 3.5 se ganaron 21.68 unidades en 43 ofertas. En la 4.5 se perdieron 14.26 en 23. Las bandas desde −151 hacia abajo y las líneas enteras tuvieron cero selecciones. Los segmentos se solapan. En segmentos.csv y contexto.csv constan W/L, cuota decimal media, equilibrio por precio, Brier, unidades, ROI e intervalo de ROI agrupado por partido. Disponibles localía para 203/204, minutos estimados para 204, alineación esperada para 72 y confirmada para 1. Para 131 falta estado de alineación. No se dedujo titularidad a partir de participación, ni se asignó un tipo principal/alternativa sin etiqueta. Posición, uso ofensivo, favoritismo, ritmo y riesgo de paliza prepartido no quedaron certificados para esta cohorte. Descanso e historial contra el rival usan actuaciones y calendario registrados antes del pronóstico; el cambio de minutos recientes es un indicador indirecto de rol. El error real de minutos se usa exclusivamente para explicar resultados posteriores.

Los tres bloques consecutivos de cuatro fechas dieron −8.98, +13.71 y +1.31 unidades. Drawdown máximo al cierre de jornada 15.64 unidades; racha máxima de 11 pérdidas en orden de captura e ID, susceptible de variar entre observaciones simultáneas. IC95% de ROI por jornada −22.20% a +27.44%; por juego aproximadamente −13.6% a +19.8%. Bajar 0.05 la cuota decimal de todos los aciertos deja +1.04 unidades. Sensibilidad a media y una unidad de línea con precio fijo disponible en sensibilidad.csv. Son escenarios hipotéticos.

En 3,000 muestras aleatorias del mismo tamaño por semana, lado y banda de precio, mediana −8.41 unidades, fracción que igualó o superó el beneficio observado ≈0.003. El emparejamiento no reproduce dependencia por juego, jugador y jornada, ni iguala cada cuota exacta. Por ello esa fracción no es una prueba confirmatoria de ventaja. Brier en las mismas 204 ofertas: Poisson 0.24892, modelo calibrado 0.24655, precio implícito con margen 0.24644. La señal de asistencias justifica observar el siguiente período, preservando el criterio original.

### I6–I8 · Piloto privado y preparación por componente

El piloto de asistencias reprodujo 2,513 ofertas, 2,031 evaluaciones y hasta seis capturas por serie antigua. El replay produjo los mismos totales al repetirlo. El ledger SQLite de desarrollo conserva candidatos, precio, hora, participación, minutos, media original cuando existe, modelo de minutos, referencia Poisson, probabilidad calibrada, EV, ranking y resultado en registro separado. La probabilidad original ausente permanece nula. En el ensayo de versiones se admitió un precio nuevo, se preservó la primera proyección, se evitó una segunda escritura del mismo recibo y se rechazó información llegada después del comienzo. El corte de ranking se hace en el instante de captura entre candidatos con EV positivo, una selección por jugador y partido. Los ocho límites de ranking ya están en H_rankings. El experimento no inicia un flujo prospectivo.

| Mercado | Unidades Over / Under de H | ROI total H | ROI de la alternativa I |
|---|---:|---:|---:|
| Rebotes | −42.59 / +33.23 | −2.86% | −8.51% |
| Puntos | −19.83 / +3.96 | −3.84% | −4.78% |
| Triples | +0.54 / −14.11 | −5.75% | −15.50% |

Se ajustó en datos anteriores al 16 de diciembre un modelo distinto por mercado: mezcla de minutos para REB, binomial negativa para PTS y Gamma-Poisson para triples, combinando distribución y precio con un término simétrico para dirección. Entrenamientos de 1,242, 1,264 y 1,063 decisiones. La evaluación se hizo en las fechas posteriores ya exploradas en H. Ningún candidato mejoró el ROI global. La ventaja descriptiva del Under de rebotes merece un seguimiento separado con fórmula fijada antes del siguiente juego. Sesgos de minutos y participación solo se pueden medir sobre partidos vinculados; la ausencia de precio opuesto y de clasificación confiable de líneas impide atribuir las pérdidas exclusivamente al margen o a las alternativas.

Escenario presupuestario ilustrativo de 30 ciclos al mes, con almacenamiento lógico en MB. Costo de publicación de NBA no autorizado. El uso efectivo puede variar con índices, replicación y frecuencia. No hay presupuesto recurrente nuevo.

| Bloque | Requisito, cambio y prueba | Consumo mensual ilustrativo | Riesgo y reversión | Orden |
|---|---|---:|---|---|
| A · Captura | Reusar recibos actuales con ID, hora, fuente, vigencia y regla. Preservar ofertas y contexto sin duplicación. | 1,000 entradas × 2–4 KB × 30 = 60–120 MB si se copian completas; preferir referencias | Precios caducados, estados sin fuente. Retirar escritor nuevo conservando originales. | Primero, privado |
| B · Períodos | 23 familias ensayadas en H. Agregar registro idempotente por período y regla OT. Exigir la corrección de cero fraccionario. | 460 × 1–3 KB × 30 = 13.8–41.4 MB | Liquidación por operador y períodos sin final. Desactivar captura derivada de B. | Segundo, un ciclo |
| C · Props | Ledger de candidatos, revisiones y liquidaciones. AST primero; REB/PTS/3PM como comparadores. Cuatro combinaciones siguen sin media original verificable en H. | 1,000 AST/REB × 2–4 KB × 30 = 60–120 MB; 6,000 adicionales = 360–720 MB | DNP, precios alternos y selección retrospectiva. Retirar escritor de C dejando las revisiones. | Tercero, solo después de aprobación |
| D · Rankings | Vistas por mercado, cuota, versión y hora. Top 1/3/5/7/10/25/50/todos. Liquidación y métricas por registro. | Una referencia de 0.2–0.5 KB por cada 1,000 candidatos × 30 = 6–15 MB; una vista puede evitar persistencia | Reordenamiento posterior y doble conteo. Volver al lector anterior. | Tras validar C |

Estas cifras estiman espacio, no dólares. Reusar datos evita nuevas llamadas deportivas. El costo incremental de cómputo y transferencia al publicar requiere comprobar uso incluido en el período de facturación y medir bytes/tiempo del primer ciclo.

### I9 · Tenis de mesa

A las 3:36:48 p. m. PR, 3,615 contratos pendientes, 1,205 partidos y 1,088 partidos con más de 24 horas. Antigüedad media de los partidos ya iniciados: 252.66 horas. Diez ciclos del 28–31 de diciembre hicieron diez llamadas al suplemento, todas con SPORTSAPI_TT_BAD_RESPONSE y sin finales. El cliente intenta primero /v2/search por el nombre de la liga; al fallar no alcanza /v2/fixtures por fecha UTC y league_id. El código actual agrupa 400, 402 y 404 bajo el mismo mensaje. El aviso de vencimiento del trial hace plausible un 402; el historial no conserva el HTTP exacto. No se hizo una consulta de pago para averiguarlo. Se separaron los códigos en desarrollo y se probaron con respuestas controladas.

El cliente actual admite dos fechas por turno y busca juegos de las últimas seis jornadas de 24 h. 857 de los 1,205 pendientes eran anteriores al 25 de diciembre. Una reparación del suplemento reciente no recupera por sí sola el archivo antiguo. El manifiesto agrupó 1,205 IDs en 32 lotes fecha UTC–fuente con jugadores y horas. País, torneo y competición pendientes de confirmar figuran como nulos. El ensayo de cola incluye cursor de página, reintento, respeto de Retry-After, rechazo de recibos caducados y suspensión por permisos o pago. Para nuevos encuentros, almacenar competición, país e IDs de ambos jugadores al congelar el original. Usar un cruce de identidad revisado y exigir correspondencia de torneo, hora, orden y sets antes de liquidar automáticamente.

Las fechas completas 28–30 promediaron 299 contratos nuevos y 85 liquidados al día: crecimiento neto de 214. A ese ritmo el atraso aumenta. Para reducirlo a cero en 30 días con entradas similares se necesitan al menos 420 liquidaciones diarias; a 600 serían unos 12 días. No son capacidades demostradas. De 1,205 IDs, 34 tenían final interno candidato libre cercano, 79 solo candidatos usados y 1,092 ninguno. El porcentaje efectivamente recuperable sigue sin determinarse. Como segunda fuente de investigación, Table Tennis Totals publica sets por liga. SBK Scores registra Eliasz–Rolak el 31 dic a las 14:05 UTC, final 3–1, coincidente con la hora y jugadores del original NetBet 1-32071135. Queda en verificación manual; no se atribuyó el total de puntos ni se reutilizó el resultado de una revancha. Confirmar licencia para automatización/comercialización antes de conectar el archivo. Propuesta: publicar por separado un lector de finales, medir finales únicos útiles por petición y evaluar si supera las entradas. Fuentes: https://sportsapi.app/docs/fixtures · https://tabletennistotals.com/leagues/tt-elite-series · https://sbkscores.com/en-GB/table-tennis/2026-12-31/adrian-eliasz-vs-jaroslaw-rolak .

### I10 · NCAAF

IDs ESPN 401874429 Florida–Nebraska, 401874396 SMU–UCLA, 401874430 USC–Ole Miss y 401874431 Baylor–Missouri. Al corte, la consulta al almacén de contexto no devolvió un final utilizable para esos IDs. El sitio oficial de Florida tenía el marcador parcial en 15–8 y estadísticas que sumaban 45 minutos de posesión. No se calificó ese parcial. Se retuvieron ocho filas por equipo, cuatro unidades independientes, y la fecha congelada de cada una. La prueba de liquidación cubre comparación de error absoluto contra rival/L5 y precio de total de equipo cuando exista. Las líneas disponibles de spread/total del partido no se transformaron en una línea comercial del equipo. No se reporta una mejora mientras falte un marcador oficial. El perfil 2026-W53 pasó otra vez unicidad, fase, disponibilidad real, versiones y rechazo de insumos futuros. Para publicar: almacenar primero la recepción natural del perfil; validar el escritor en un único bowl para ML/margen/total, luego verificar la liquidación antes de ampliar. Fuentes: https://floridagators.com/game-center/28496 · https://media.bowlseason.com/2026-27/ .

### I11 · Política propuesta de certificación

La unidad de certificación es deporte × mercado × estrategia × versión × regla de precio y selección. Registrar antes del piloto la hipótesis, comparación primaria, operador, stake, hora, exclusiones, política de DNP, fecha de análisis, pérdida máxima tolerada y fuente de cierre. Las modificaciones crean otra cohorte. Una observación por decisión accionable; agrupar precios, jugadores y alternativas del mismo juego, y series de un día. Estudiar primero resultados por juego y por jornada y usar la incertidumbre más conservadora.

Para poder estadístico de 80% y error unilateral de 5%, la aproximación inicial es n efectivo = techo[(z(1−α/m)+z(0.80))² × varianza del retorno / ventaja²] con m hipótesis primarias. Se observa una desviación de 1.057 unidades por selección en asistencias. Una sola estrategia requiere aproximadamente 2,763 decisiones independientes para detectar un ROI de 5%, 7,675 para 3% y 30,698 para 1.5%. Para 3% con cuatro estrategias simultáneas, 11,799 independientes. Estas cifras cambian con la mezcla de precios, comisión y dependencia. En las 12 jornadas, la inflación de varianza empírica fue 3.39 por día y 1.38 por juego. Si se mantuvieran esas agrupaciones, el ejemplo de 3% sería del orden de 1,530 jornadas o 3,270 juegos; estas dos estimaciones alternativas son inestables y no se suman. Estimar de nuevo con un piloto ciego a resultados de selección. Planificar un corte fijo o gasto de alfa anticipado. Controlar pruebas primarias con Holm; usar Bonferroni conservador para planificación. Nuevos filtros se validan en fechas nuevas.

| Estado | Evidencia necesaria |
|---|---|
| ⚫ Sin desarrollar | Falta fórmula o fuente identificable. |
| 🔵 En investigación | Análisis retrospectivo con limitaciones explícitas. |
| 🟣 Modelo funcional | Reproducción, versiones, pruebas de reglas e integridad aprobadas. |
| 🟠 Validación prospectiva | Candidatos y decisiones realmente congelados antes del juego, seguimiento activo, sin promoción. |
| 🟡 Evidencia prometedora | Señal contra referencia con incertidumbre aún insuficiente para certificar. |
| 🟢 Estrategia certificada | Holdout y prospectiva separados; límite inferior ajustado del ROI neto sobre cero, Brier/calibración contra mercado comparable, CLV comparable por línea y operador, cobertura de cierre suficiente para evaluar sesgo, estabilidad entre bloques y bajo exclusión del mejor día/partido, drawdown dentro del presupuesto definido antes de observar la cohorte. Exigir aprobación humana. |
| 🔴 Evidencia deteriorada o incidencia crítica | Error de integridad o deterioro prospectivo según límites predefinidos. Pausar la exposición comercial y preservar la medición. |

Accuracy y unidades se presentan con la cuota y la muestra. La fiabilidad se estudia con Brier, bins de calibración, intercepto/pendiente e intervalos por jornada. Contrastar contra la probabilidad sin margen del mismo contrato y, cuando exista precio de cierre, comparar la cuota tomada con el cierre del mismo lado y línea. Un cierre inexistente queda como dato faltante. Exigir cobertura y ausencia de sesgo de selección antes de interpretar el CLV. El presupuesto de drawdown depende del riesgo aceptable del producto y debe acordarse antes de la evaluación final.

### I12 · Continuidad

Inventario conservado: 164 mercados, 49 oportunidades internas y 43 recuperaciones originales. No se publicó ninguna estrategia. El tracker incorpora los doce bloques, economía medida por versión, matriz de carga, criterios de certificación y comparación de estabilidad. La próxima evaluación económica será sobre una jornada nueva capturada prospectivamente; sin autorización de NBA aún no hay fecha de inicio. El paquete privado incluye ledger, resultados por oferta, manifiesto de TT, pruebas y capturas. Los cambios de desarrollo se conservan en rama separada, sin despliegue.
