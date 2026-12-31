"""Date-aware evaluation of a sport/market with its own cadence."""
def assess(events_expected, coverage, last_success, now, cadence, grace, stale_pending):
 if cadence<=0 or grace<0:raise ValueError('invalid cadence')
 flags=[]
 if stale_pending:flags.append('resultados atrasados')
 if events_expected is None:flags.append('calendario por confirmar')
 elif events_expected:
  if coverage is None:flags.append('cobertura desconocida')
  elif coverage<events_expected:flags.append('cobertura parcial')
  if last_success is None or now-last_success>cadence+grace:flags.append('revisar ciclo')
 return flags or ['sin incidencia observada' if events_expected else 'sin jornada']
