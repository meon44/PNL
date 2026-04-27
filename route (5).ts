*{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%}
body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f8f9fb;color:#1a1a2e;font-size:14px}

:root{
  --blue:#2563eb;--blue-light:#eff6ff;--blue-mid:#dbeafe;
  --green:#16a34a;--green-light:#f0fdf4;
  --orange:#ea580c;--orange-light:#fff7ed;
  --red:#dc2626;--red-light:#fef2f2;
  --gray:#64748b;--gray-light:#f1f5f9;
  --border:#e2e8f0;--white:#fff;
  --shadow:0 1px 3px rgba(0,0,0,.08);
}

/* Layout */
.app{display:flex;height:100vh;overflow:hidden}
.sidebar{width:220px;background:var(--white);border-right:1px solid var(--border);display:flex;flex-direction:column;flex-shrink:0}
.main{flex:1;overflow-y:auto;display:flex;flex-direction:column}

/* Sidebar */
.logo{padding:20px 16px 16px;border-bottom:1px solid var(--border)}
.logo-name{font-size:18px;font-weight:700;color:var(--blue);letter-spacing:-.5px}
.logo-sub{font-size:11px;color:var(--gray);margin-top:2px}
.nav{padding:12px 8px;flex:1}
.nav-item{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:8px;cursor:pointer;color:var(--gray);font-size:13px;font-weight:500;transition:all .15s;width:100%;background:none;border:none;text-align:left}
.nav-item:hover{background:var(--gray-light);color:#1a1a2e}
.nav-item.active{background:var(--blue-light);color:var(--blue)}
.nav-icon{font-size:16px;width:20px;text-align:center}

/* Topbar */
.topbar{background:var(--white);border-bottom:1px solid var(--border);padding:0 24px;height:56px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}
.topbar-title{font-size:15px;font-weight:600}
.topbar-right{display:flex;align-items:center;gap:10px}

/* Buttons */
.btn{display:inline-flex;align-items:center;gap:6px;padding:7px 14px;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;border:1px solid var(--border);background:var(--white);color:#1a1a2e;transition:all .15s;text-decoration:none}
.btn:hover{background:var(--gray-light)}
.btn-primary{background:var(--blue);color:#fff;border-color:var(--blue)}
.btn-primary:hover{background:#1d4ed8}
.btn-danger{background:var(--red);color:#fff;border-color:var(--red)}
.btn-sm{padding:5px 10px;font-size:12px}

/* Cards */
.card{background:var(--white);border:1px solid var(--border);border-radius:12px;overflow:hidden;margin-bottom:20px}
.card-header{padding:14px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between}
.card-title{font-size:14px;font-weight:600}
.card-body{padding:16px}

/* KPI */
.kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:24px}
.kpi-card{background:var(--white);border:1px solid var(--border);border-radius:12px;padding:16px;position:relative;overflow:hidden}
.kpi-accent{position:absolute;top:0;left:0;width:3px;height:100%}
.kpi-label{font-size:11px;font-weight:500;color:var(--gray);text-transform:uppercase;letter-spacing:.5px}
.kpi-value{font-size:22px;font-weight:700;margin:4px 0 2px}
.kpi-sub{font-size:11px;color:var(--gray)}

/* Table */
.table-wrap{overflow-x:auto}
table.data{width:100%;border-collapse:collapse}
table.data th{padding:10px 14px;text-align:left;font-size:11px;font-weight:600;color:var(--gray);text-transform:uppercase;letter-spacing:.4px;border-bottom:1px solid var(--border);background:var(--gray-light);white-space:nowrap}
table.data td{padding:11px 14px;border-bottom:1px solid var(--border);font-size:13px}
table.data tr:last-child td{border-bottom:none}
table.data tbody tr:hover td{background:#fafbfc}
table.data .total-row td{background:#f8faff;font-weight:600;border-top:2px solid var(--blue-mid)}

/* Badges */
.badge{display:inline-flex;align-items:center;padding:3px 8px;border-radius:20px;font-size:11px;font-weight:600}
.badge-INTERNE{background:#dbeafe;color:#1d4ed8}
.badge-INDEP{background:#fef9c3;color:#854d0e}
.badge-ST{background:#ffe4e6;color:#be123c}
.badge-actif{background:#dcfce7;color:#15803d}
.badge-inactif{background:#f1f5f9;color:#64748b}

/* Form */
.form-group{margin-bottom:14px}
.form-label{display:block;font-size:12px;font-weight:500;color:#374151;margin-bottom:5px}
.form-input,.form-select{width:100%;padding:8px 10px;border:1px solid var(--border);border-radius:8px;font-size:13px;background:var(--white);outline:none;transition:border .15s}
.form-input:focus,.form-select:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(37,99,235,.1)}
.grid-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.grid-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px}

/* Modal */
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.4);z-index:100;display:flex;align-items:flex-start;justify-content:center;padding:40px 20px;overflow-y:auto}
.modal{background:var(--white);border-radius:14px;width:100%;max-width:560px;box-shadow:0 20px 60px rgba(0,0,0,.2)}
.modal-header{padding:20px 24px 0;display:flex;align-items:center;justify-content:space-between}
.modal-title{font-size:16px;font-weight:700}
.modal-close{background:none;border:none;font-size:22px;cursor:pointer;color:var(--gray);line-height:1;padding:2px 6px}
.modal-body{padding:20px 24px}
.modal-footer{padding:16px 24px 20px;display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--border)}

/* Saisie grid */
.saisie-header{display:grid;gap:4px;padding:0 0 6px}
.saisie-row{display:grid;gap:4px;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)}
.saisie-row:last-child{border-bottom:none}
.month-input{width:100%;text-align:center;padding:6px 2px;border:1px solid var(--border);border-radius:6px;font-size:12px;font-weight:500;outline:none;background:var(--white)}
.month-input:focus{border-color:var(--blue);background:var(--blue-light)}
.month-input.filled{background:#f0fdf4;border-color:#86efac}

/* Alerts */
.alert{padding:12px 14px;border-radius:8px;font-size:13px;margin-bottom:8px;display:flex;align-items:flex-start;gap:8px}
.alert-warn{background:#fff7ed;color:#9a3412;border:1px solid #fed7aa}
.alert-ok{background:var(--green-light);color:#14532d;border:1px solid #bbf7d0}

/* Progress */
.progress{height:6px;background:#e2e8f0;border-radius:3px;overflow:hidden;width:80px;display:inline-block;vertical-align:middle}
.progress-fill{height:100%;border-radius:3px}

/* Tabs */
.tabs{display:flex;gap:2px;padding:4px;background:var(--gray-light);border-radius:10px}
.tab{padding:5px 14px;border-radius:7px;cursor:pointer;font-size:13px;font-weight:500;color:var(--gray);border:none;background:none}
.tab.active{background:var(--white);color:#1a1a2e;box-shadow:var(--shadow)}

/* Empty */
.empty{text-align:center;padding:48px 20px;color:var(--gray)}

/* Content area */
.content{padding:24px}
.page-section{margin-bottom:24px}

.icon-btn{background:none;border:1px solid var(--border);border-radius:6px;padding:4px 8px;cursor:pointer;font-size:13px;color:var(--gray);transition:all .15s}
.icon-btn:hover{background:var(--gray-light)}
.icon-btn.delete:hover{background:var(--red-light);color:var(--red);border-color:#fca5a5}

.spinner{display:inline-block;width:16px;height:16px;border:2px solid var(--border);border-top-color:var(--blue);border-radius:50%;animation:spin .6s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}

.loading-page{display:flex;align-items:center;justify-content:center;height:200px;gap:10px;color:var(--gray)}

.two-col{display:grid;grid-template-columns:1fr 1fr;gap:16px}
@media(max-width:768px){.two-col{grid-template-columns:1fr}}
