# Pick Analyzer · Portada multideporte
Actualización del 30 de diciembre de 2026. Estado: vista previa para aprobación visual. Rama preview/portada-multideporte, ruta /portada. La página de producción conserva su ruta de inicio.

## Decisión de producto
Hoy, Deportes y Resultados como navegación principal. Verde reservado para estrategias con rentabilidad certificada por mercado y versión. La portada enlaza al registro de certificación del dashboard. Mantener separadas la antigüedad de los datos y la calidad predictiva. Permitir jornadas con cero selecciones. Publicación de la portada pendiente de aprobación visual.

## Tracker
- Implementado: directorio de las once rutas canónicas a partir de PICK_SPORTS.
- Implementado: Hoy y últimos resultados para la regla prospectiva NCAAB_ML_75_V1. Solo filas con recibo del escritor de producción. Se muestran probabilidad, hora PR, final conciliado y cuota si existe. Los históricos retrospectivos no entran.
- Implementado: cartelera NBA desde la última captura horaria disponible de nba_market_schedules_v1. Enlace al análisis con fecha PR e identificador del partido. Si falla la lectura se conserva el acceso al archivo NBA.
- Verificación en Chromium: componente renderizado con datos de Supabase del 30 de diciembre en escritorio 1440 y móvil 390 px. Once destinos por deporte, cero desbordamiento horizontal, resultado Baylor 112–49 al expandir, enlace NOP @ DET con ID 21718390 y jornada sin selecciones. Se comprobó que el componente de destino NBA consume el parámetro game. Las capturas locales omiten la navegación global; la respuesta y el filtro del sitio protegido requieren prueba con una sesión autorizada.
- Producción NCAAB: #441 recuperó el calendario; #442 congeló la regla. Al corte de las 4:50 p. m. PR: 138 eventos prepartido, 3 selecciones, 135 pases; Baylor, Vanderbilt e Iowa State acertaron. Los tres locales, sin cuotas. Rentabilidad pendiente.
- Pendiente: conectar las demás fuentes de selección y de resultados por mercado; la presencia de un deporte en el directorio solo acredita su ruta. Incorporar la certificación vigente a la portada reutilizando el registro del dashboard.

## Próximo trabajo
1. Aprobar el diseño en móvil y escritorio. En la vista protegida verificar el recorrido hasta un partido NBA, el filtro seleccionado y la navegación de regreso.
2. Priorizar NBA (estados de carga de Cheat Sheets y última jornada disponible), NHL (porteros, tiros, PP/PK y frescura) y tenis de mesa (finales y sets pendientes).
3. NCAAF y NFL por semana; fútbol por liga y 1X2; tenis y UFC por torneo/cartelera; MLB y BSN con última campaña cuando no haya jornada. Integrar por deporte solo con fuente prepartido, identificación estable y tratamiento de estado vacío, parcial o vencido.
4. Mantener la portada en preview hasta aprobar las vistas. Validar también los controles con teclado, en móvil y con sesión de producción antes de cambiar el inicio.

## Para retomar en otro chat
Abrir este tracker, revisar main y el PR de preview/portada-multideporte, y consultar docs/audits/2026-12-28-ncaab-hoy/seguimiento.md en preview/ncaab-hoy-pilot. Confirmar datos actuales antes de presentar métricas de otro día. Mantener el detalle por deporte y las selecciones experimentales separados del estado verde.


## Revisión visual 2 · 30 de diciembre
En /portada, el directorio es el único listado de deportes. Historial, aprendizaje y estado permanece disponible al pie. En la tarjeta NCAAB se cuentan todos los pronósticos con recibo de la jornada PR y se distinguen pases, falta de pronósticos y error de lectura. Supabase: el día 30 tuvo 43 partidos evaluados y cero selecciones. Las capturas de 390 y 1440 px corresponden al componente con los datos archivados de esa jornada. Pendiente aprobación visual.


## Diseño compartido de los deportes · revisión 3
La vista previa instala una cabecera común desde el layout raíz, con acceso a portada, directorio y resultados. Las rutas deportivas comparten el nombre de la disciplina, familia de mercados, acceso a jornada, certificación y guía de pronóstico/cuota/rentabilidad. Cheat Sheets disponible en NBA, NHL y NCAAB. La capa reutiliza los proveedores originales y las funciones de cada deporte. En NBA se retiró la navegación lateral antigua de la vista previa y se distingue la captura pendiente de un cero confirmado. Sin cambios de modelo, señales o precios. La uniformidad interior de módulos especializados debe revisarse pantalla por pantalla. Pendiente aprobación visual y publicación. Los resultados y el estado de las pruebas están también en el PR #443.


## Revisión 4 · mercados primero
Petición visual: retirar análisis manual, Vista técnica GOAT y Seguimiento V2 SHADOW de NBA. Mantener Top 25, Moneyline, Spread, Total, Player props y Cuartos/Mitades con los filtros y el orden de elegibilidad existentes. NBA deja de consultar decision-learning desde la jornada. En los demás deportes priorizar el tablero de su mercado, diferenciar proyección, cuota y resultado, y conservar las alertas de cobertura relevantes. NHL y NCAAB ya no montan los paneles manuales en la entrada. NFL, tenis, BSN y UFC presentan ganador y resultados por competición; MLB mantiene su navegación de mercados. Sin cambios en modelos ni liquidaciones. Publicación pendiente de aprobación visual. Ver PR #443 para comprobaciones y capturas.


## Propuesta comercial · aprobación visual pendiente
Consultar [diseño, auditoría, ensayos y tracker](./concepto-comercial.md) y [consulta retrospectiva NCAAB](./evaluacion-ncaab.sql). El prototipo privado Pick_Analyzer_Concepto.html y sus ocho capturas están en la Library del proyecto. Próximo punto de control: aprobación visual; conciliar 8/17 en totales NBA e investigar continuidad de la calibración prospectiva NCAAB. El prototipo no está en producción.
