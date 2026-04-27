'use client'
import { useEffect, useState, useRef } from 'react'
import Layout from '@/components/Layout'
import { fmt, fmtK, fmtPct, MOIS, TOTAL_JOURS_OUVRES, COLORS, STATUT_COLORS } from '@/lib/utils'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

export default function Dashboard() {
  const [data, setData] = useState<any>(null)
  const [annee, setAnnee] = useState(2025)
  const caRef = useRef<HTMLCanvasElement>(null)
  const statutRef = useRef<HTMLCanvasElement>(null)
  const charts = useRef<Record<string,Chart>>({})

  useEffect(() => {
    fetch(`/api/dashboard?annee=${annee}`)
      .then(r => r.json())
      .then(setData)
  }, [annee])

  useEffect(() => {
    if (!data || !caRef.current || !statutRef.current) return
    Object.values(charts.current).forEach((c:any) => c.destroy())

    const { consultants, parStatut } = data
    charts.current.ca = new Chart(caRef.current, {
      type: 'bar',
      data: {
        labels: consultants.map((c:any) => c.code || c.nom.split(' ')[0]),
        datasets: [{
          label: 'CA',
          data: consultants.map((c:any) => parseFloat(c.total_ca)),
          backgroundColor: COLORS.map(c => c+'cc'),
          borderRadius: 6, borderSkipped: false
        }]
      },
      options: { responsive:true, maintainAspectRatio:false,
        plugins:{ legend:{display:false}, tooltip:{callbacks:{label:(v:any)=>fmt(v.raw)}} },
        scales:{ x:{grid:{display:false}}, y:{ticks:{callback:(v:any)=>fmtK(v)}, grid:{color:'#f1f5f9'}} }
      }
    })

    const statLabels = parStatut.map((s:any) => s.statut)
    const statData = parStatut.map((s:any) => parseFloat(s.ca))
    const statColors = statLabels.map((s:string) => STATUT_COLORS[s] || '#94a3b8')
    charts.current.statut = new Chart(statutRef.current, {
      type: 'doughnut',
      data: { labels:statLabels, datasets:[{ data:statData, backgroundColor:statColors, borderWidth:2, borderColor:'#fff' }] },
      options: { responsive:true, maintainAspectRatio:false, cutout:'65%',
        plugins:{ legend:{display:false}, tooltip:{callbacks:{label:(v:any)=>v.label+': '+fmt(v.raw)}} }
      }
    })
    return () => { Object.values(charts.current).forEach((c:any) => c.destroy()) }
  }, [data])

  if (!data) return <Layout title="Dashboard"><div className="loading-page"><div className="spinner"></div>Chargement…</div></Layout>

  const { consultants, parStatut } = data
  const totalCA    = consultants.reduce((s:number,c:any)=>s+parseFloat(c.total_ca),0)
  const totalMarge = consultants.reduce((s:number,c:any)=>s+parseFloat(c.total_marge),0)
  const totalJours = consultants.reduce((s:number,c:any)=>s+parseFloat(c.total_jours),0)
  const txMarge    = totalCA > 0 ? totalMarge/totalCA*100 : 0
  const txOccup    = totalJours / (TOTAL_JOURS_OUVRES * (consultants.length||1)) * 100
  const tjmMoyen   = consultants.length > 0 ? consultants.reduce((s:number,c:any)=>s+parseFloat(c.tjm),0)/consultants.length : 0

  const kpis = [
    { label:'CA facturé YTD',   value:fmt(totalCA),              sub:String(annee),                          color:'#2563eb' },
    { label:'Marge brute',      value:fmt(totalMarge),           sub:fmtPct(txMarge)+' de marge',             color:'#16a34a' },
    { label:'Jours facturés',   value:Math.round(totalJours)+' j',sub:consultants.length+' consultants',     color:'#7c3aed' },
    { label:'Taux occupation',  value:fmtPct(txOccup),           sub:TOTAL_JOURS_OUVRES+' j ouvrés an.',     color:'#ea580c' },
    { label:'Consultants actifs',value:String(consultants.length),sub:'équipe',                              color:'#0891b2' },
    { label:'TJM moyen',        value:fmt(tjmMoyen),             sub:'équipe',                               color:'#db2777' },
  ]

  const alertes: string[] = []
  consultants.forEach((c:any) => {
    const tx = parseFloat(c.total_jours) / TOTAL_JOURS_OUVRES * 100
    if (tx < 80 && parseFloat(c.total_jours) > 0) alertes.push(`${c.nom} — Taux occupation faible : ${fmtPct(tx)} (objectif 80%)`)
    const pct = c.tjm > 0 ? (c.tjm-c.cjm)/c.tjm*100 : 0
    if (pct < 15) alertes.push(`${c.nom} — Marge brute faible : ${fmtPct(pct)} (objectif 15%)`)
    if (c.contrat === '60 jours') alertes.push(`${c.nom} — Contrat court (60 jours) à renouveler`)
  })

  return (
    <Layout title="Dashboard">
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
        <span style={{fontSize:13,fontWeight:500,color:'var(--gray)'}}>Année</span>
        <select className="form-select" style={{width:100}} value={annee} onChange={e=>setAnnee(+e.target.value)}>
          {[2024,2025,2026,2027].map(y=><option key={y}>{y}</option>)}
        </select>
        <button className="btn btn-sm" onClick={()=>fetch('/api/seed',{method:'POST'}).then(()=>location.reload())}>
          Initialiser données
        </button>
      </div>

      <div className="kpi-grid">
        {kpis.map(k=>(
          <div key={k.label} className="kpi-card">
            <div className="kpi-accent" style={{background:k.color}}></div>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-value">{k.value}</div>
            <div className="kpi-sub">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header"><span className="card-title">CA par consultant</span></div>
          <div style={{padding:'12px 16px 16px'}}>
            <div style={{position:'relative',height:220}}><canvas ref={caRef} role="img" aria-label="CA par consultant"></canvas></div>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Répartition par statut</span>
            <div style={{display:'flex',gap:8}}>
              {parStatut.map((s:any)=>(
                <span key={s.statut} style={{display:'flex',alignItems:'center',gap:4,fontSize:11}}>
                  <span style={{width:8,height:8,borderRadius:'50%',background:STATUT_COLORS[s.statut]||'#94a3b8',display:'inline-block'}}></span>
                  {s.statut} ({s.nb})
                </span>
              ))}
            </div>
          </div>
          <div style={{padding:'12px 16px 16px'}}>
            <div style={{position:'relative',height:220}}><canvas ref={statutRef} role="img" aria-label="Répartition statut"></canvas></div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Alertes</span></div>
        <div style={{padding:14}}>
          {alertes.length === 0
            ? <div className="alert alert-ok">✓ Aucune alerte — tout est en ordre</div>
            : alertes.map((a,i)=><div key={i} className="alert alert-warn">⚠ {a}</div>)
          }
        </div>
      </div>
    </Layout>
  )
}
