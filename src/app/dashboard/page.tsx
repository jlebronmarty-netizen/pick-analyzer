import DashboardShell from '@/components/dashboard/DashboardShell'
import DashboardSection from '@/components/dashboard/DashboardSection'
import TodayDecisionPanel from '@/components/dashboard/TodayDecisionPanel'
import DashboardDeveloperGroups from '@/components/dashboard/DashboardDeveloperGroups'
import AdvancedEvidenceDisclosure from '@/components/dashboard/AdvancedEvidenceDisclosure'
import OfficialPerformanceOverview from '@/components/dashboard/OfficialPerformanceOverview'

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
        <OfficialPerformanceOverview />
      </DashboardSection>
      <AdvancedEvidenceDisclosure>
        <TodayDecisionPanel />
        <DashboardDeveloperGroups />
      </AdvancedEvidenceDisclosure>
    </DashboardShell>
  )
}
