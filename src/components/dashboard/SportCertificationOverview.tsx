import Link from 'next/link';
import styles from './sport-directory.module.css';
import {PICK_SPORTS} from './SportDecisionNavigation';

type Certificate = {
  sport: typeof PICK_SPORTS[number]['id'];
  strategy: string;
  version: string;
  evidenceUrl: string;
  validFrom: string;
  expiresAt: string;
};

// Only reviewed strategy versions belong here. Remove a suspended certificate.
// Historical wins and operational status do not grant publication eligibility.
const certificates: readonly Certificate[] = [];

export default function SportCertificationOverview() {
  const now = Date.now();
  const active = certificates.filter(c => Date.parse(c.validFrom) <= now && now < Date.parse(c.expiresAt));
  return <section aria-label="Certificación por deporte" className="space-y-4">
    <h2 className="text-xl font-semibold">Certificación por deporte</h2>
    <p className="text-sm text-slate-300">{active.length === 0
      ? 'Todavía no hay estrategias con rentabilidad certificada. Entra a un deporte para ver sus selecciones experimentales y resultados.'
      : 'El verde identifica los deportes con una estrategia certificada vigente.'}</p>
    <ul className={styles.grid}>
      {PICK_SPORTS.map(sport => {
        const strategies = active.filter(c => c.sport === sport.id);
        const certified = strategies.length > 0;
        return <li key={sport.id} className={styles.card}>
          <Link href={sport.href} prefetch={false} className={styles.link}>
            <span className={styles.label}>{sport.label}</span>
            <span className={styles.state}>
              <span aria-hidden="true" className={'h-2.5 w-2.5 rounded-full '+(certified?'bg-green-400':'bg-slate-500')} />
              {certified?'Certificado':'Apagado'}
            </span>
            <span aria-hidden="true" className={styles.arrow}>→</span>
          </Link>
          {strategies.map(c => <Link key={c.strategy+c.version} href={c.evidenceUrl} className="mt-2 block text-sm underline">{c.strategy} · {c.version}</Link>)}
        </li>;
      })}
    </ul>
  </section>;
}
