import type {Metadata,Viewport} from 'next'
import './globals.css'
import './sports.css'
import Presentation from '@/components/dashboard/Presentation'
import CanonicalDashboardBoundary from '@/components/pick2/CanonicalDashboardBoundary'
import {PersonalizationProvider} from '@/context/PersonalizationContext'
import SportNavigation from '@/components/dashboard/SportNavigation'
export const metadata:Metadata={title:'Pick Analyzer',description:'Plataforma multideporte de análisis, probabilidades, cuotas y resultados'}
export const viewport:Viewport={width:'device-width',initialScale:1}
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){
 const content=<CanonicalDashboardBoundary>{children}</CanonicalDashboardBoundary>;
 return <html lang="es" suppressHydrationWarning className="h-full antialiased"><body className="min-h-full flex flex-col"><PersonalizationProvider>{process.env.VERCEL_ENV==='preview'?<Presentation>{content}</Presentation>:<><SportNavigation/>{content}</>}</PersonalizationProvider></body></html>
}
