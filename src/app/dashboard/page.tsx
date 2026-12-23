import SportCertificationOverview from '@/components/dashboard/SportCertificationOverview'
import DashboardShell from '@/components/dashboard/DashboardShell'
import DashboardSection from '@/components/dashboard/DashboardSection'
import TodayDecisionPanel from '@/components/dashboard/TodayDecisionPanel'
import DashboardDeveloperGroups from '@/components/dashboard/DashboardDeveloperGroups'
import AdvancedEvidenceDisclosure from '@/components/dashboard/AdvancedEvidenceDisclosure'
import OfficialPerformanceOverview from '@/components/dashboard/OfficialPerformanceOverview'
import { Suspense } from 'react'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default function DashboardPage() {
  return (
    <DashboardShell>
      <DashboardSection
        id="today"
        eyebrow="Pick Analyzer"
        title="Resumen de deportes"
      >
        <SportCertificationOverview />
        <details className="rounded-xl border border-slate-700 p-4"><summary className="cursor-pointer font-semibold">Historial y métricas de investigación</summary>
        <Suspense fallback={<p role="status" className="text-sm text-slate-400">Cargando historial…</p>}>
          <OfficialPerformanceOverview />
        </Suspense>
        </details>
      </DashboardSection>
      <AdvancedEvidenceDisclosure>
        <TodayDecisionPanel />
        <DashboardDeveloperGroups />
      </AdvancedEvidenceDisclosure>
    </DashboardShell>
  )
}
