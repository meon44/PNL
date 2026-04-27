'use client'
import { useEffect, useState, useRef } from 'react'
import Layout from '@/components/Layout'
import { fmt, fmtPct, fmtK, MOIS, JOURS_OUVRES, TOTAL_JOURS_OUVRES, COLORS, ANNEES } from '@/lib/utils'
import { Chart, registerables } from 'chart.js'
Chart.register(...registerables)

type ChartType = 'ca'|'marge'|'tx'

export default function Evolution() {
  const [data, setData] = useState<any>(null)
  const [annee, setAnnee] = useState(2025)
  const [chartType, setChartType] = useState<ChartType>('ca')
  const evolRef = useRef<HTMLCanvasElement>(null)
  const evolChart = useRef<Chart|null>(null)

  useEffect(()=>{
    Promise.all([
      fetch(`/api/dashboard?annee=${annee}`).then(r=>r.json()),
      fetch(`/api/saisie?annee=${annee}`).then(r=>r.json())
    ]).then(([dash, saisie]) => setData({...dash, saisie}))
  },[annee])

  useEffect(()=>{
    if(!data||!evolRef.current) return
    if(evolChart.current){ evolChart.current.destroy(); evolChart.current=null }

    const { consultants, saisie } = data
    const getVal = (cid:number, m:number) => {
      const s = saisie.find((x:any)=>x.consultant_id===cid && x.mois===m)
      const jours = s ? parseFloat(s.jours) : 0
      const c = consultants.find((x:any)=>x.id===cid)
      if(!c) return 0
      if(chartType==='ca') return jours * parseFloat(c.tjm)
      if(chartType==='marge') return jours * (parseFloat(c.tjm)-parseFloat(c.cjm))
      return jours / (JOURS_OUVRES[m]||1) * 100
    }

    const isLine = chartType==='tx'
    evolChart.current = new Chart(evolRef.current, {
      type: isLine ? 'line' : 'bar',
      data: {
        labels: MOIS,
        datasets: consultants.map((c:any, i:number) => ({
          label: c.code || c.nom,
          data: MOIS.map((_,m)=>Math.round(getVal(c.id,m)*10)/10),
          backgroundColor: COLORS[i%COLORS.length]+(isLine?'':'aa'),
          borderColor: COLORS[i%COLORS.length],
          borderWidth: isLine?2:1,
          pointRadius: isLine?4:0,
          fill: false,
          tension: .3,
          borderRadius: isLine?0:4,
          borderSkipped: false,
          stack: isLine ? undefined : 'stack'
        }))
      },
      options:{
        responsive:true, maintainAspectRatio:false,
        plugins:{
          legend:{ labels:{boxWidth:10,padding:14,font:{size:11}} },
          tooltip:{ callbacks:{ label:(v:any)=>v.dataset.label+': '+(chartType==='tx'?fmtPct(v.raw):fmt(v.raw)) } }
        },
        scales:{
          x:{ stacked:!isLine, grid:{display:false}, ticks:{autoSkip:false,font:{size:11}} },
          y:{ stacked:!isLine, ticks:{callback:(v:any)=>chartType==='tx'?Math.round(v)+'%':fmtK(v)}, grid:{color:'#f1f5f9'} }
        }
      }
    })
  },[data, chartType])

  if(!data) return <Layout title="Évolution"><div className="loading-page"><div className="spinner"></div>Chargement…</div></Layout>

  const { consultants, saisie } = data
  const totalCA    = consultants.reduce((s:number,c:any)=>s+parseFloat(c.total_ca),0)
  const totalMarge = consultants.reduce((s:number,c:any)=>s+parseFloat(c.total_marge),0)
  const totalJours = consultants.reduce((s:number,c:any)=>s+parseFloat(c.total_jours),0)
  const txMarge    = totalCA>0 ? totalMarge/totalCA*100 : 0
  const txOccup    = totalJours/(TOTAL_JOURS_OUVRES*(consultants.length||1))*100

  return (
    <Layout title="Évolution">
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
        <span style={{fontSize:13,fontWeight:500,color:'var(--gray)'}}>Année</span>
        <select className="form-select" style={{width:100}} value={annee} onChange={e=>setAnnee(+e.target.value)}>
          {ANNEES.map(y=><option key={y}>{y}</option>)}
        </select>
      </div>

      <div className="kpi-grid">
        {[
          {label:'CA total',value:fmt(totalCA),color:'#2563eb'},
          {label:'Marge totale',value:fmt(totalMarge),color:'#16a34a'},
          {label:'% Marge',value:fmtPct(txMarge),color:'#7c3aed'},
          {label:'Tx occupation moyen',value:fmtPct(txOccup),color:'#ea580c'},
        ].map(k=>(
          <div key={k.label} className="kpi-card">
            <div className="kpi-accent" style={{background:k.color}}></div>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-value">{k.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Mensuel {annee}</span>
          <div className="tabs">
            {(['ca','marge','tx'] as ChartType[]).map(t=>(
              <button key={t} className={`tab${chartType===t?' active':''}`} onClick={()=>setChartType(t)}>
                {t==='ca'?'CA':t==='marge'?'Marge':'Tx occupation'}
              </button>
            ))}
          </div>
        </div>
        <div style={{padding:'12px 16px 16px'}}>
          <div style={{position:'relative',height:280}}>
            <canvas ref={evolRef} role="img" aria-label="Évolution mensuelle"></canvas>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Récapitulatif par consultant</span></div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr>
              <th>Consultant</th><th>Statut</th><th>Jours</th><th>CA</th><th>Marge</th><th>% Marge</th><th>Tx occupation</th>
            </tr></thead>
            <tbody>
              {consultants.map((c:any) => {
                const j=parseFloat(c.total_jours), ca=parseFloat(c.total_ca), mg=parseFloat(c.total_marge)
                const pct=ca>0?mg/ca*100:0
                const tx=j/TOTAL_JOURS_OUVRES*100
                const badgeClass = {INTERNE:'badge-INTERNE',INDEP:'badge-INDEP','S/T':'badge-ST'}[c.statut as string]||'badge-INTERNE'
                return (
                  <tr key={c.id}>
                    <td><strong>{c.nom}</strong></td>
                    <td><span className={`badge ${badgeClass}`}>{c.statut}</span></td>
                    <td>{Math.round(j)} j</td>
                    <td><strong>{fmt(ca)}</strong></td>
                    <td>{fmt(mg)}</td>
                    <td><span style={{color:pct>=20?'var(--green)':pct>=15?'#92400e':'var(--red)',fontWeight:600}}>{fmtPct(pct)}</span></td>
                    <td>
                      <div style={{display:'flex',alignItems:'center',gap:8}}>
                        <div className="progress" style={{width:80}}>
                          <div className="progress-fill" style={{width:`${Math.min(tx,100)}%`,background:tx>=80?'var(--green)':tx>=60?'#f59e0b':'var(--red)'}}></div>
                        </div>
                        <span style={{fontWeight:600,fontSize:12,color:tx>=80?'var(--green)':'var(--orange)'}}>{fmtPct(tx)}</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
              <tr className="total-row">
                <td colSpan={2}><strong>TOTAL</strong></td>
                <td>{Math.round(totalJours)} j</td>
                <td><strong>{fmt(totalCA)}</strong></td>
                <td><strong>{fmt(totalMarge)}</strong></td>
                <td><strong>{fmtPct(txMarge)}</strong></td>
                <td><strong>{fmtPct(txOccup)}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  )
}
