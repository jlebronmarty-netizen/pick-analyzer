import {getMultisportModelReport} from '@/services/multisport-model-read.service';
import SportModelOverview from './SportModelOverview';

import SportCertificationOverview from './SportCertificationOverview';
import {Suspense} from 'react';

async function PerformanceHistory() {
  const report=await getMultisportModelReport();
  return <>
    {report.readWarnings.length>0&&<p role="status" className="rounded-xl border border-amber-400/30 p-4 text-sm text-amber-200">Cobertura parcial: {report.readWarnings.join(' · ')}</p>}
    <SportModelOverview cards={report.cards}/>
  </>;
}

export default function OfficialPerformanceOverview() {
  return <>
    <SportCertificationOverview />
    <details className="rounded-xl border border-slate-700 p-4">
      <summary className="cursor-pointer font-semibold">Historial y métricas de investigación</summary>
      <Suspense fallback={<p role="status">Cargando historial…</p>}>
        <PerformanceHistory />
      </Suspense>
    </details>
  </>;
}
