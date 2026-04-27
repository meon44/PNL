'use client'
import { useEffect, useState, useCallback } from 'react'
import Layout from '@/components/Layout'
import { fmt, MOIS, JOURS_OUVRES, ANNEES } from '@/lib/utils'

type C = { id:number; nom:string; code:string; tjm:number; cjm:number; actif:number }
type SaisieMap = Record<string, number>

export default function Saisie() {
  const [consultants, setConsultants] = useState<C[]>([])
  const [annee, setAnnee] = useState(2025)
  const [saisie, setSaisie] = useState<SaisieMap>({})
  const [saving, setSaving] = useState<string|null>(null)

  const key = (cid:number, m:number) => `${cid}_${m}`

  const load = useCallback(async () => {
    const [cs, ss] = await Promise.all([
      fetch('/api/consultants').then(r=>r.json()),
      fetch(`/api/saisie?annee=${annee}`).then(r=>r.json())
    ])
    setConsultants(cs.filter((c:C)=>c.actif===1))
    const map: SaisieMap = {}
    ss.forEach((s:any) => { map[key(s.consultant_id, s.mois)] = parseFloat(s.jours) })
    setSaisie(map)
  }, [annee])

  useEffect(()=>{ load() }, [load])

  const handleChange = async (cid:number, mois:number, val:string) => {
    const jours = parseFloat(val) || 0
    const k = key(cid, mois)
    setSaisie(prev => ({...prev, [k]: jours}))
    setSaving(k)
    await fetch('/api/saisie', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ consultant_id:cid, annee, mois, jours })
    })
    setSaving(null)
  }

  const getCA = (cid:number, tjm:number, mois:number) => (saisie[key(cid,mois)]||0) * tjm
  const getTotalJours = (cid:number) => MOIS.reduce((_,__,m) => _ + (saisie[key(cid,m)]||0), 0)
  const getTotalCA = (cid:number, tjm:number) => MOIS.reduce((_,__,m) => _ + getCA(cid,tjm,m), 0)

  const totalParMois = (m:number) => consultants.reduce((s,c) => s + getCA(c.id,c.tjm,m), 0)

  const colW = `160px repeat(12, 1fr)`

  return (
    <Layout title="Saisie mensuelle">
      <div style={{display:'flex',alignItems:'center',gap:10,marginBottom:20}}>
        <span style={{fontSize:13,fontWeight:500,color:'var(--gray)'}}>Année</span>
        <select className="form-select" style={{width:100}} value={annee} onChange={e=>setAnnee(+e.target.value)}>
          {ANNEES.map(y=><option key={y}>{y}</option>)}
        </select>
        <span style={{fontSize:12,color:'var(--gray)'}}>Saisir les jours facturés par consultant et par mois</span>
      </div>

      <div className="card" style={{overflow:'auto'}}>
        <div style={{minWidth:1100}}>
          {/* Header */}
          <div style={{display:'grid',gridTemplateColumns:colW,gap:4,padding:'10px 16px',background:'var(--gray-light)',borderBottom:'1px solid var(--border)'}}>
            <div style={{fontSize:11,fontWeight:600,color:'var(--gray)'}}>Consultant</div>
            {MOIS.map((m,i)=>(
              <div key={m} style={{textAlign:'center',fontSize:11,fontWeight:600,color:'var(--gray)'}}>
                {m}<br/><span style={{fontWeight:400}}>{JOURS_OUVRES[i]}j</span>
              </div>
            ))}
          </div>

          {/* Rows */}
          <div style={{padding:'8px 16px'}}>
            {consultants.map((c,ci)=>(
              <div key={c.id} style={{display:'grid',gridTemplateColumns:colW,gap:4,alignItems:'center',
                padding:'8px 0',borderBottom:'1px solid var(--border)',
                background:ci%2===0?'transparent':'#fafbfc'}}>
                <div>
                  <div style={{fontWeight:600,fontSize:13}}>{c.nom}</div>
                  <div style={{fontSize:11,color:'var(--gray)'}}>{fmt(c.tjm)}/j · {c.code}</div>
                </div>
                {MOIS.map((_,m)=>{
                  const k = key(c.id, m)
                  const v = saisie[k] || 0
                  const ca = v * c.tjm
                  return (
                    <div key={m} style={{position:'relative'}}>
                      <input
                        type="number" min="0" max="25" step="0.5"
                        value={v || ''}
                        placeholder="0"
                        className={`month-input${v>0?' filled':''}`}
                        title={`${MOIS[m]}: ${v}j = ${fmt(ca)}`}
                        onChange={e=>handleChange(c.id, m, e.target.value)}
                        style={{opacity: saving===k ? 0.5 : 1}}
                      />
                      {v > 0 && <div style={{fontSize:10,color:'var(--blue)',textAlign:'center',marginTop:2}}>{fmt(ca)}</div>}
                    </div>
                  )
                })}
              </div>
            ))}

            {/* Totals */}
            <div style={{display:'grid',gridTemplateColumns:colW,gap:4,alignItems:'center',
              padding:'10px 0',background:'#f0f7ff',borderRadius:8,marginTop:8,fontWeight:600}}>
              <div style={{fontSize:13}}>TOTAL CA</div>
              {MOIS.map((_,m)=>{
                const t = totalParMois(m)
                return <div key={m} style={{textAlign:'center',fontSize:12,color:t>0?'var(--blue)':'var(--gray)'}}>
                  {t>0 ? fmt(t) : '—'}
                </div>
              })}
            </div>
          </div>

          {/* Summary */}
          <div style={{padding:'12px 16px',borderTop:'1px solid var(--border)',display:'flex',gap:24,flexWrap:'wrap'}}>
            {consultants.map(c=>{
              const j = getTotalJours(c.id)
              const ca = getTotalCA(c.id, c.tjm)
              if(j===0) return null
              return <div key={c.id} style={{fontSize:12}}>
                <strong>{c.code}</strong>: {Math.round(j)}j · <span style={{color:'var(--blue)'}}>{fmt(ca)}</span>
              </div>
            })}
          </div>
        </div>
      </div>
    </Layout>
  )
}
