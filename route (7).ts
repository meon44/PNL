'use client'
import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { fmt, fmtPct } from '@/lib/utils'

type C = {
  id:number; nom:string; code:string; statut:string; client:string; mission:string;
  responsable:string; tjm:number; cjm:number; contrat:string; debut:string; actif:number
}
const empty: Omit<C,'id'> = { nom:'',code:'',statut:'INTERNE',client:'',mission:'',responsable:'',tjm:0,cjm:0,contrat:'2 ans',debut:'',actif:1 }

export default function Consultants() {
  const [list, setList] = useState<C[]>([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState<Omit<C,'id'>>(empty)
  const [editId, setEditId] = useState<number|null>(null)
  const [saving, setSaving] = useState(false)

  const load = () => fetch('/api/consultants').then(r=>r.json()).then(setList)
  useEffect(()=>{ load() },[])

  const upd = (k: string, v: any) => setForm(f=>({...f,[k]:v}))

  const openNew = () => { setForm(empty); setEditId(null); setModal(true) }
  const openEdit = (c:C) => { setForm({...c}); setEditId(c.id); setModal(true) }

  const save = async () => {
    if(!form.nom.trim()){alert('Nom obligatoire');return}
    setSaving(true)
    const url = editId ? `/api/consultants/${editId}` : '/api/consultants'
    const method = editId ? 'PUT' : 'POST'
    await fetch(url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(form)})
    setSaving(false); setModal(false); load()
  }

  const del = async (id:number) => {
    if(!confirm('Supprimer ce consultant ?')) return
    await fetch(`/api/consultants/${id}`,{method:'DELETE'})
    load()
  }

  const badgeClass = (s:string) => ({INTERNE:'badge-INTERNE',INDEP:'badge-INDEP','S/T':'badge-ST'}[s]||'badge-INTERNE')

  return (
    <Layout title="Consultants">
      <div className="card">
        <div className="card-header">
          <span className="card-title">{list.length} consultant{list.length!==1?'s':''}</span>
          <button className="btn btn-primary" onClick={openNew}>+ Ajouter</button>
        </div>
        {list.length === 0
          ? <div className="empty">Aucun consultant. Cliquez sur "+ Ajouter".</div>
          : <div className="table-wrap">
              <table className="data">
                <thead><tr>
                  <th>Nom</th><th>Statut</th><th>Client</th><th>Mission</th>
                  <th>TJM</th><th>Marge brute</th><th>Contrat</th><th>Statut</th><th></th>
                </tr></thead>
                <tbody>
                  {list.map(c=>{
                    const mb = (c.tjm||0)-(c.cjm||0)
                    const pct = c.tjm > 0 ? mb/c.tjm*100 : 0
                    return (
                      <tr key={c.id} style={c.actif===0?{opacity:.5}:undefined}>
                        <td><strong>{c.nom}</strong><br/><span style={{color:'var(--gray)',fontSize:11}}>{c.code}</span></td>
                        <td><span className={`badge ${badgeClass(c.statut)}`}>{c.statut}</span></td>
                        <td>{c.client||'—'}</td>
                        <td style={{color:'var(--gray)',fontSize:12}}>{c.mission||'—'}</td>
                        <td><strong>{fmt(c.tjm||0)}</strong></td>
                        <td>{fmt(mb)} <span style={{color:'var(--gray)',fontSize:11}}>{fmtPct(pct)}</span></td>
                        <td style={{fontSize:12}}>{c.contrat||'—'}</td>
                        <td><span className={`badge ${c.actif===1?'badge-actif':'badge-inactif'}`}>{c.actif===1?'Actif':'Inactif'}</span></td>
                        <td>
                          <div style={{display:'flex',gap:4}}>
                            <button className="icon-btn btn-sm" onClick={()=>openEdit(c)}>✏</button>
                            <button className="icon-btn delete btn-sm" onClick={()=>del(c.id)}>🗑</button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
        }
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{editId?'Modifier':'Nouveau consultant'}</div>
              <button className="modal-close" onClick={()=>setModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Nom / Prénom *</label>
                  <input className="form-input" value={form.nom} onChange={e=>upd('nom',e.target.value)} placeholder="Laurent MARTIN"/>
                </div>
                <div className="form-group">
                  <label className="form-label">Code (3-4 lettres)</label>
                  <input className="form-input" value={form.code} onChange={e=>upd('code',e.target.value.toUpperCase())} maxLength={4} placeholder="LMA"/>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Statut *</label>
                  <select className="form-select" value={form.statut} onChange={e=>upd('statut',e.target.value)}>
                    <option>INTERNE</option><option>INDEP</option><option>S/T</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Client facturé</label>
                  <input className="form-input" value={form.client} onChange={e=>upd('client',e.target.value)} placeholder="NOM CLIENT"/>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Mission</label>
                  <input className="form-input" value={form.mission} onChange={e=>upd('mission',e.target.value)}/>
                </div>
                <div className="form-group">
                  <label className="form-label">Responsable client</label>
                  <input className="form-input" value={form.responsable} onChange={e=>upd('responsable',e.target.value)}/>
                </div>
              </div>
              <div className="grid-3">
                <div className="form-group">
                  <label className="form-label">TJM (€)</label>
                  <input className="form-input" type="number" value={form.tjm||''} onChange={e=>upd('tjm',+e.target.value)} placeholder="500"/>
                </div>
                <div className="form-group">
                  <label className="form-label">CJM (€)</label>
                  <input className="form-input" type="number" value={form.cjm||''} onChange={e=>upd('cjm',+e.target.value)} placeholder="400"/>
                </div>
                <div className="form-group">
                  <label className="form-label">Visu contrat</label>
                  <select className="form-select" value={form.contrat} onChange={e=>upd('contrat',e.target.value)}>
                    <option>60 jours</option><option>6 mois</option><option>1 an</option><option>2 ans</option><option>3 ans</option>
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Démarrage mission</label>
                  <input className="form-input" type="date" value={form.debut||''} onChange={e=>upd('debut',e.target.value)}/>
                </div>
                <div className="form-group">
                  <label className="form-label">Actif</label>
                  <select className="form-select" value={String(form.actif)} onChange={e=>upd('actif',+e.target.value)}>
                    <option value="1">Oui</option><option value="0">Non</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={()=>setModal(false)}>Annuler</button>
              <button className="btn btn-primary" onClick={save} disabled={saving}>
                {saving?<><span className="spinner"></span> Enregistrement…</>:'Enregistrer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
