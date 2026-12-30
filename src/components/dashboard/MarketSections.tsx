'use client';
import {useState, type ReactNode} from 'react';
export default function MarketSections({label,market,results}:{label:string;market:ReactNode;results:ReactNode}) {
 const [showResults,setShowResults]=useState(false);
 return <div className="space-y-4">
  <nav aria-label="Mercados y resultados" className="flex flex-wrap gap-2">
   <button type="button" aria-pressed={!showResults} onClick={()=>setShowResults(false)}>{label}</button>
   <button type="button" aria-pressed={showResults} onClick={()=>setShowResults(true)}>Resultados</button>
  </nav>
  {showResults?results:market}
 </div>;
}
