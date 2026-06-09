import React, { useState, useEffect, useCallback } from "react";

// ── Palette ────────────────────────────────────────────────────────────────
const C = {
  dark:   "#0E1A26", dark2:  "#1A2A3A", dark3:  "#243447",
  gold:   "#C9A227", goldL:  "#FFF8E1", goldD:  "#9C7D1E",
  green:  "#1E7E34", greenL: "#D4EDDA",
  red:    "#C0392B", redL:   "#FDECEA",
  blue:   "#1A6FA8", blueL:  "#EAF2FB",
  purple: "#6C3483", purpleL:"#F4ECF7",
  orange: "#D35400", orangeL:"#FEF0E7",
  gray:   "#F4F4F4", gray2:  "#E0E0E0", gray3: "#9E9E9E",
  white:  "#FFFFFF", text:   "#1A1A1A", textM: "#555555",
};

// ── Storage helpers (localStorage) ────────────────────────────────────────
const load = async (key) => {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : null;
  } catch { return null; }
};
const save = async (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};

// ── Initial seed data ──────────────────────────────────────────────────────
const SEED = {
  clients: [
    { id: "c1", name: "Le Comptoir du Suquet", type: "Brasserie", contact: "Marc D.", phone: "06 12 34 56 78", email: "marc@comptoir.fr", pack: "Essentiel", mrr: 350, status: "actif", startDate: "2025-03-01", notes: "Client très satisfait. Veut passer au Premium en juillet." },
    { id: "c2", name: "Fratello Pizza", type: "Pizzeria", contact: "Sofia L.", phone: "06 98 76 54 32", email: "sofia@fratello.fr", pack: "Premium", mrr: 600, status: "actif", startDate: "2025-02-15", notes: "Super engagement Instagram. Demande de Reels supplémentaires." },
  ],
  prospects: [
    { id: "p1", name: "Brasserie Les Flots", contact: "Pierre M.", phone: "06 11 22 33 44", email: "", stage: "contact", notes: "Rencontré lors d'un événement. Intéressé par le pack Essentiel.", nextAction: "2025-06-15" },
    { id: "p2", name: "Sushi Yuki", contact: "Yuki T.", phone: "", email: "yuki@sushiyuki.fr", stage: "audit", notes: "Audit gratuit fait. Attente de retour pour devis.", nextAction: "2025-06-12" },
    { id: "p3", name: "La Table Provençale", contact: "Anne R.", phone: "06 55 44 33 22", email: "", stage: "devis", notes: "Devis envoyé le 1er juin. Pack Premium. Suit.", nextAction: "2025-06-10" },
  ],
  tasks: [
    { id: "t1", clientId: "c1", title: "3 posts Instagram semaine 23", type: "instagram", due: "2025-06-10", done: false, priority: "haute" },
    { id: "t2", clientId: "c1", title: "Post GMB semaine 23", type: "gmb", due: "2025-06-09", done: false, priority: "moyenne" },
    { id: "t3", clientId: "c2", title: "Reel préparation pizza", type: "instagram", due: "2025-06-11", done: false, priority: "haute" },
    { id: "t4", clientId: "c2", title: "Rapport mensuel mai", type: "rapport", due: "2025-06-07", done: true, priority: "haute" },
    { id: "t5", clientId: "c1", title: "Mise à jour GMB horaires été", type: "gmb", due: "2025-06-14", done: false, priority: "basse" },
  ],
  invoices: [
    { id: "i1", clientId: "c1", num: "2025-001", amount: 350, status: "payée", date: "2025-05-01", dueDate: "2025-05-31", desc: "Pack Essentiel — Mai 2025" },
    { id: "i2", clientId: "c2", num: "2025-002", amount: 600, status: "payée", date: "2025-05-01", dueDate: "2025-05-31", desc: "Pack Premium — Mai 2025" },
    { id: "i3", clientId: "c1", num: "2025-003", amount: 350, status: "en attente", date: "2025-06-01", dueDate: "2025-06-30", desc: "Pack Essentiel — Juin 2025" },
    { id: "i4", clientId: "c2", num: "2025-004", amount: 600, status: "en attente", date: "2025-06-01", dueDate: "2025-06-30", desc: "Pack Premium — Juin 2025" },
  ],
  profile: {
    companyName: "ForkDigital",
    address: "1 Rue du Digital, 75000 Paris",
    siret: "123 456 789 00010",
    tva: "FR00123456789",
    email: "contact@forkdigital.fr",
    phone: "01 23 45 67 89"
  },
  calendar: [
    { id: "e1", clientId: "c1", date: "2025-06-09", platform: "gmb", content: "Post spécial menu d'été", status: "prévu" },
    { id: "e2", clientId: "c1", date: "2025-06-10", platform: "instagram", content: "Photo tartare de thon", status: "prévu" },
    { id: "e3", clientId: "c2", date: "2025-06-10", platform: "instagram", content: "Reel pâte à pizza maison", status: "prévu" },
    { id: "e4", clientId: "c1", date: "2025-06-12", platform: "instagram", content: "Coulisses brigade", status: "prévu" },
    { id: "e5", clientId: "c2", date: "2025-06-13", platform: "facebook", content: "Événement soirée italienne", status: "prévu" },
  ],
};

// ── Helpers ────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const fmt = (n) => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d) => d ? new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }) : "—";
const packMrr = (pack) => pack === "Starter" ? 150 : pack === "Premium" ? 600 : 350;
const invoiceNumber = (count) => `${new Date().getFullYear()}-${String(count).padStart(3, "0")}`;
const invoiceMonthLabel = (date) => new Date(date).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
const ensureMonthlyInvoices = (d) => {
  const month = new Date().toISOString().slice(0, 7);
  const existing = new Set(d.invoices.filter(i => i.date?.slice(0, 7) === month).map(i => i.clientId));
  const lastDay = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  let nextCount = d.invoices.length + 1;
  const newInvoices = d.clients.filter(c => c.status === "actif" && !existing.has(c.id)).map(c => ({
    id: uid(),
    clientId: c.id,
    num: invoiceNumber(nextCount++),
    amount: c.mrr,
    status: "en attente",
    date: `${month}-01`,
    dueDate: `${month}-${String(lastDay).padStart(2, "0")}`,
    desc: `Pack ${c.pack} — ${invoiceMonthLabel(`${month}-01`)}`
  }));
  return newInvoices.length ? { ...d, invoices: [...d.invoices, ...newInvoices] } : d;
};

const buildInvoiceHtml = (invoice, client, profile) => {
  const dueDate = invoice.dueDate ? fmtDate(invoice.dueDate) : "";
  const companyName = profile?.companyName || "ForkDigital";
  const companyAddress = profile?.address || "";
  const companySiret = profile?.siret || "";
  const companyTva = profile?.tva || "";
  const companyEmail = profile?.email || "";
  const companyPhone = profile?.phone || "";
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Facture ${invoice.num}</title><style>
    body{font-family:Arial,Helvetica,sans-serif;color:#1a1a1a;padding:24px;}
    header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:24px;gap:20px;}
    h1{font-size:24px;margin:0;}
    section{margin-bottom:20px;}
    table{width:100%;border-collapse:collapse;margin-top:16px;}
    td,th{padding:10px;border:1px solid #ddd;text-align:left;vertical-align:top;}
    tfoot th{border-top:2px solid #1a1a1a;}
    .total{font-size:18px;font-weight:700;}
    .badge{display:inline-block;padding:6px 12px;background:#F4EDDB;color:#6A5100;border-radius:999px;font-weight:700;}
  </style></head><body>
    <header>
      <div>
        <div style="font-size:28px;font-weight:700;line-height:1.1;">${companyName}</div>
        <div style="color:#555;margin-top:8px;">Facture professionnelle</div>
        <div style="margin-top:8px;font-size:13px;color:#555;">${companyAddress}</div>
        <div style="margin-top:4px;font-size:13px;color:#555;">SIRET: ${companySiret} · TVA: ${companyTva}</div>
      </div>
      <div style="text-align:right;min-width:170px;">
        <div style="font-size:14px;color:#555;">N° ${invoice.num}</div>
        <div style="margin-top:6px;">Date : ${fmtDate(invoice.date)}</div>
        <div>Échéance : ${dueDate}</div>
        <div style="margin-top:10px;font-size:13px;color:#555;">${companyEmail}</div>
        <div style="font-size:13px;color:#555;">${companyPhone}</div>
      </div>
    </header>
    <section>
      <div style="margin-bottom:12px;font-weight:700;">Client</div>
      <div>${client.name}</div>
      <div>${client.type}</div>
      <div>${client.contact} ${client.email ? `· ${client.email}` : client.phone ? `· ${client.phone}` : ""}</div>
    </section>
    <section>
      <div style="margin-bottom:12px;font-weight:700;">Description</div>
      <div>${invoice.desc}</div>
    </section>
    <section>
      <table>
        <thead><tr><th>Désignation</th><th style="width:140px">Montant</th></tr></thead>
        <tbody>
          <tr><td>${invoice.desc}</td><td>${fmt(invoice.amount)}</td></tr>
        </tbody>
        <tfoot>
          <tr><th>Total</th><th>${fmt(invoice.amount)}</th></tr>
        </tfoot>
      </table>
    </section>
    <section style="margin-top:24px;color:#555;font-size:13px;">
      Merci de votre confiance. Paiement à 30 jours selon les conditions convenues.
    </section>
    <script>window.onload=function(){window.print();};</script>
  </body></html>`;
};

const PLATFORM_COLOR = { instagram: "#E1306C", facebook: "#1877F2", gmb: C.gold, tiktok: "#000", rapport: C.purple };
const PLATFORM_ICON  = { instagram: "📸", facebook: "📘", gmb: "📍", tiktok: "🎵", rapport: "📊" };
const STAGE_COLOR = { contact: C.gray3, audit: C.orange, devis: C.blue, négociation: C.purple, signé: C.green, perdu: C.red };
const STAGE_LABEL = { contact: "Contact", audit: "Audit", devis: "Devis envoyé", négociation: "Négociation", signé: "Signé", perdu: "Perdu" };
const PACK_COLOR  = { Starter: C.gray3, Essentiel: C.blue, Premium: C.gold };

// ── Micro-components ───────────────────────────────────────────────────────
const Badge = ({ label, color = C.gray3, bg }) => (
  <span style={{ display: "inline-block", padding: "2px 10px", borderRadius: 50, fontSize: 11, fontWeight: 700,
    background: bg || color + "22", color }}>
    {label}
  </span>
);

const Card = ({ children, style = {} }) => (
  <div style={{ background: C.white, borderRadius: 14, border: `1px solid ${C.gray2}`, padding: 20,
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)", ...style }}>
    {children}
  </div>
);

const Btn = ({ children, onClick, variant = "primary", small, style = {}, disabled }) => {
  const base = { display:"inline-flex", alignItems:"center", gap:6, padding: small ? "6px 14px" : "10px 20px",
    borderRadius: 50, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", border: "none",
    fontSize: small ? 12 : 13, transition: "all .2s", opacity: disabled ? 0.5 : 1, ...style };
  const variants = {
    primary:  { background: C.gold, color: C.dark },
    ghost:    { background: "transparent", color: C.dark2, border: `1.5px solid ${C.gray2}` },
    danger:   { background: C.redL, color: C.red, border: `1px solid ${C.red}33` },
    success:  { background: C.greenL, color: C.green },
  };
  return <button style={{ ...base, ...variants[variant] }} onClick={onClick} disabled={disabled}>{children}</button>;
};

const Input = ({ label, value, onChange, type = "text", placeholder, style = {} }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    {label && <label style={{ fontSize: 11, fontWeight: 700, color: C.textM, textTransform: "uppercase", letterSpacing: .5 }}>{label}</label>}
    <input value={value} onChange={e => onChange(e.target.value)} type={type} placeholder={placeholder}
      style={{ padding: "9px 13px", borderRadius: 9, border: `1.5px solid ${C.gray2}`, fontSize: 13,
        fontFamily: "inherit", outline: "none", background: C.gray, ...style }} />
  </div>
);

const Select = ({ label, value, onChange, options }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
    {label && <label style={{ fontSize: 11, fontWeight: 700, color: C.textM, textTransform: "uppercase", letterSpacing: .5 }}>{label}</label>}
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ padding: "9px 13px", borderRadius: 9, border: `1.5px solid ${C.gray2}`, fontSize: 13,
        fontFamily: "inherit", background: C.gray, cursor: "pointer" }}>
      {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
    </select>
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.45)", display:"flex", alignItems:"center",
    justifyContent:"center", zIndex:1000, padding:16 }} onClick={onClose}>
    <div style={{ background: C.white, borderRadius: 18, padding: 28, width: "100%", maxWidth: 520,
      maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.3)" }}
      onClick={e => e.stopPropagation()}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
        <h3 style={{ fontSize:16, color: C.dark, margin:0 }}>{title}</h3>
        <button onClick={onClose} style={{ background:"none", border:"none", fontSize:20, cursor:"pointer", color: C.gray3 }}>×</button>
      </div>
      {children}
    </div>
  </div>
);

const SectionTitle = ({ children, action }) => (
  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
    <h2 style={{ fontSize:17, fontWeight:800, color: C.dark, margin:0 }}>{children}</h2>
    {action}
  </div>
);

// ── DASHBOARD ──────────────────────────────────────────────────────────────
function Dashboard({ data }) {
  const { clients, tasks, invoices, prospects } = data;
  const activeClients = clients.filter(c => c.status === "actif");
  const mrr = activeClients.reduce((s, c) => s + (c.mrr || 0), 0);
  const pendingInv = invoices.filter(i => i.status === "en attente").reduce((s, i) => s + i.amount, 0);
  const todayTasks = tasks.filter(t => !t.done && t.due <= today());
  const hotProspects = prospects.filter(p => ["devis","négociation"].includes(p.stage));

  const stats = [
    { label: "MRR", value: fmt(mrr), sub: `${activeClients.length} clients actifs`, color: C.gold, icon: "💰" },
    { label: "En attente", value: fmt(pendingInv), sub: "Factures à encaisser", color: C.orange, icon: "📄" },
    { label: "Tâches urgentes", value: todayTasks.length, sub: "À faire aujourd'hui", color: todayTasks.length > 0 ? C.red : C.green, icon: "⚡" },
    { label: "Prospects chauds", value: hotProspects.length, sub: "Devis / Négociation", color: C.blue, icon: "🔥" },
  ];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
      {/* KPI row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(180px,1fr))", gap:14 }}>
        {stats.map(s => (
          <Card key={s.label} style={{ borderTop: `3px solid ${s.color}` }}>
            <div style={{ fontSize:22, marginBottom:4 }}>{s.icon}</div>
            <div style={{ fontSize:24, fontWeight:900, color: s.color, lineHeight:1 }}>{s.value}</div>
            <div style={{ fontSize:11, fontWeight:700, color: C.textM, marginTop:4 }}>{s.label}</div>
            <div style={{ fontSize:11, color: C.gray3 }}>{s.sub}</div>
          </Card>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        {/* Tâches urgentes */}
        <Card>
          <SectionTitle>⚡ Tâches urgentes</SectionTitle>
          {todayTasks.length === 0
            ? <p style={{ fontSize:13, color: C.gray3 }}>✅ Rien d'urgent — bien joué !</p>
            : todayTasks.slice(0,5).map(t => {
                const client = data.clients.find(c => c.id === t.clientId);
                return (
                  <div key={t.id} style={{ display:"flex", gap:10, alignItems:"flex-start",
                    borderBottom:`1px solid ${C.gray}`, paddingBottom:10, marginBottom:10 }}>
                    <span style={{ fontSize:16 }}>{PLATFORM_ICON[t.type] || "📋"}</span>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:600, color: C.text }}>{t.title}</div>
                      <div style={{ fontSize:11, color: C.gray3 }}>{client?.name} · Échéance {fmtDate(t.due)}</div>
                    </div>
                    <Badge label={t.priority} color={t.priority==="haute"?C.red:t.priority==="moyenne"?C.orange:C.gray3} />
                  </div>
                );
              })
          }
        </Card>

        {/* Prospects pipeline */}
        <Card>
          <SectionTitle>🔥 Pipeline actif</SectionTitle>
          {hotProspects.length === 0
            ? <p style={{ fontSize:13, color: C.gray3 }}>Aucun prospect chaud en ce moment.</p>
            : hotProspects.map(p => (
              <div key={p.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                borderBottom:`1px solid ${C.gray}`, paddingBottom:10, marginBottom:10 }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:600 }}>{p.name}</div>
                  <div style={{ fontSize:11, color: C.gray3 }}>Prochain contact : {fmtDate(p.nextAction)}</div>
                </div>
                <Badge label={STAGE_LABEL[p.stage]} color={STAGE_COLOR[p.stage]} />
              </div>
            ))
          }
        </Card>
      </div>

      {/* Clients actifs */}
      <Card>
        <SectionTitle>👥 Clients actifs</SectionTitle>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:12 }}>
          {activeClients.map(c => (
            <div key={c.id} style={{ background: C.gray, borderRadius:12, padding:14, borderLeft:`3px solid ${PACK_COLOR[c.pack]||C.gold}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4 }}>
                <span style={{ fontWeight:700, fontSize:14 }}>{c.name}</span>
                <Badge label={c.pack} color={PACK_COLOR[c.pack]||C.gold} />
              </div>
              <div style={{ fontSize:12, color: C.textM }}>{c.type} · {c.contact}</div>
              <div style={{ fontSize:14, fontWeight:800, color: C.gold, marginTop:6 }}>{fmt(c.mrr)}/mois</div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

// ── CLIENTS ────────────────────────────────────────────────────────────────
function Clients({ data, setData }) {
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [view, setView] = useState(null);

  const openAdd = () => { setForm({ status:"actif", pack:"Essentiel", mrr: packMrr("Essentiel"), startDate: today() }); setModal("add"); };
  const openEdit = (c) => { setForm({...c}); setModal("edit"); };

  const saveClient = () => {
    if (!form.name) return;
    const client = { ...form, mrr: packMrr(form.pack) };
    setData(d => {
      const clients = modal==="edit"
        ? d.clients.map(c => c.id===form.id ? client : c)
        : [...d.clients, { ...client, id: uid() }];
      return { ...d, clients };
    });
    setModal(null);
  };

  const deleteClient = (id) => {
    if (!confirm("Supprimer ce client ?")) return;
    setData(d => ({ ...d, clients: d.clients.filter(c => c.id !== id) }));
    setView(null);
  };

  const F = (k, label, opts) => opts
    ? <Select label={label} value={form[k]||""} onChange={v => setForm(f=>({
        ...f,
        [k]: v,
        ...(k === "pack" ? { mrr: packMrr(v) } : {})
      }))} options={opts} />
    : <Input label={label} value={form[k]||""} onChange={v => setForm(f=>({...f,[k]:v}))} />;

  if (view) {
    const c = data.clients.find(x => x.id === view);
    if (!c) { setView(null); return null; }
    const clientTasks = data.tasks.filter(t => t.clientId === c.id);
    const clientInv   = data.invoices.filter(i => i.clientId === c.id);
    return (
      <div>
        <button onClick={() => setView(null)} style={{ background:"none", border:"none", cursor:"pointer",
          color: C.gold, fontWeight:700, fontSize:13, marginBottom:16 }}>← Retour aux clients</button>
        <Card style={{ borderTop:`4px solid ${PACK_COLOR[c.pack]||C.gold}` }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", flexWrap:"wrap", gap:12 }}>
            <div>
              <h2 style={{ margin:0, fontSize:22 }}>{c.name}</h2>
              <div style={{ color: C.textM, fontSize:13, marginTop:4 }}>{c.type} · {c.contact} · {c.phone}</div>
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <Btn small onClick={() => openEdit(c)}>✏️ Modifier</Btn>
              <Btn small variant="danger" onClick={() => deleteClient(c.id)}>Supprimer</Btn>
            </div>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginTop:16 }}>
            {[["Pack", c.pack], ["MRR", fmt(c.mrr)], ["Depuis", fmtDate(c.startDate)]].map(([k,v]) => (
              <div key={k} style={{ background: C.gray, borderRadius:10, padding:12 }}>
                <div style={{ fontSize:11, color: C.gray3 }}>{k}</div>
                <div style={{ fontWeight:800, color: C.dark, fontSize:16 }}>{v}</div>
              </div>
            ))}
          </div>
          {c.notes && <div style={{ marginTop:14, padding:12, background: C.goldL, borderRadius:10, fontSize:13, color: C.dark }}>{c.notes}</div>}
        </Card>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginTop:16 }}>
          <Card>
            <SectionTitle>📋 Missions en cours</SectionTitle>
            {clientTasks.filter(t=>!t.done).length === 0
              ? <p style={{ fontSize:13, color: C.gray3 }}>Aucune mission en cours.</p>
              : clientTasks.filter(t=>!t.done).map(t => (
                <div key={t.id} style={{ display:"flex", gap:8, alignItems:"center", marginBottom:8 }}>
                  <span>{PLATFORM_ICON[t.type]||"📋"}</span>
                  <div style={{ flex:1, fontSize:13 }}>{t.title}</div>
                  <div style={{ fontSize:11, color: C.gray3 }}>{fmtDate(t.due)}</div>
                </div>
              ))
            }
          </Card>
          <Card>
            <SectionTitle>💰 Factures</SectionTitle>
            {clientInv.map(i => (
              <div key={i.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:600 }}>{i.desc}</div>
                  <div style={{ fontSize:11, color: C.gray3 }}>{fmtDate(i.date)}</div>
                </div>
                <div style={{ display:"flex", gap:8, alignItems:"center" }}>
                  <span style={{ fontWeight:700 }}>{fmt(i.amount)}</span>
                  <Badge label={i.status} color={i.status==="payée"?C.green:C.orange} />
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div>
      <SectionTitle action={<Btn small onClick={openAdd}>+ Nouveau client</Btn>}>👥 Clients</SectionTitle>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:14 }}>
        {data.clients.map(c => (
          <Card key={c.id} style={{ cursor:"pointer", borderTop:`3px solid ${PACK_COLOR[c.pack]||C.gold}`,
            transition:"transform .15s, box-shadow .15s" }}
            onClick={() => setView(c.id)}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <h3 style={{ margin:0, fontSize:15 }}>{c.name}</h3>
              <Badge label={c.status} color={c.status==="actif"?C.green:C.gray3} />
            </div>
            <div style={{ fontSize:12, color: C.textM, marginTop:4 }}>{c.type}</div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:12 }}>
              <div>
                <div style={{ fontSize:11, color: C.gray3 }}>MRR</div>
                <div style={{ fontSize:18, fontWeight:900, color: C.gold }}>{fmt(c.mrr)}</div>
              </div>
              <Badge label={c.pack} color={PACK_COLOR[c.pack]||C.gold} />
            </div>
            <div style={{ fontSize:11, color: C.gray3, marginTop:8 }}>{c.contact} · Depuis {fmtDate(c.startDate)}</div>
            <div style={{ display:"flex", gap:8, marginTop:14, flexWrap:"wrap" }}>
              <Btn small variant="ghost" onClick={(e) => { e.stopPropagation(); openEdit(c); }}>✏️ Modifier</Btn>
              <Btn small variant="danger" onClick={(e) => { e.stopPropagation(); deleteClient(c.id); }}>🗑 Supprimer</Btn>
            </div>
          </Card>
        ))}
      </div>

      {modal && (
        <Modal title={modal==="edit" ? "Modifier le client" : "Nouveau client"} onClose={() => setModal(null)}>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {F("name","Nom du restaurant")}
            {F("type","Type d'établissement")}
            {F("contact","Nom du contact")}
            {F("phone","Téléphone")}
            {F("email","Email")}
            {F("pack","Pack",["Starter","Essentiel","Premium"])}
            <Input label="MRR (€)" value={form.mrr||""} onChange={v=>setForm(f=>({...f,mrr:+v}))} type="number" />
            <Input label="Date de début" value={form.startDate||""} onChange={v=>setForm(f=>({...f,startDate:v}))} type="date" />
            {F("status","Statut",["actif","en pause","résilié"])}
            <Input label="Notes" value={form.notes||""} onChange={v=>setForm(f=>({...f,notes:v}))} />
          </div>
          <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Annuler</Btn>
            <Btn onClick={saveClient}>{modal==="edit"?"Enregistrer":"Ajouter le client"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── PIPELINE ───────────────────────────────────────────────────────────────
function Pipeline({ data, setData }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const stages = ["contact","audit","devis","négociation","signé","perdu"];

  const promoteSignedClient = (d, prospect) => {
    if (prospect.stage !== "signé") return d;
    const exists = d.clients.some(c => (c.email && c.email === prospect.email) || c.name === prospect.name);
    if (exists) return d;
    const client = {
      id: uid(),
      name: prospect.name,
      type: prospect.type || "Nouveau",
      contact: prospect.contact || "",
      phone: prospect.phone || "",
      email: prospect.email || "",
      pack: "Essentiel",
      mrr: 0,
      status: "actif",
      startDate: today(),
      notes: prospect.notes || "",
    };
    return { ...d, clients: [...d.clients, client] };
  };

  const saveProspect = () => {
    if (!form.name) return;
    setData(d => {
      const isSigned = form.stage === "signé";
      const prospects = form.id
        ? d.prospects.map(p => p.id===form.id ? form : p)
        : isSigned ? d.prospects : [...d.prospects, { ...form, id: uid(), stage: form.stage||"contact" }];
      let next = { ...d, prospects };
      if (isSigned) {
        next = promoteSignedClient(next, form);
        if (form.id) {
          next = { ...next, prospects: next.prospects.filter(p => p.id !== form.id) };
        }
      }
      return next;
    });
    setModal(false);
  };

  const moveStage = (id, dir) => {
    setData(d => {
      const prospects = d.prospects.map(p => {
        if (p.id !== id) return p;
        const idx = stages.indexOf(p.stage);
        const next = stages[Math.min(Math.max(idx+dir, 0), stages.length-1)];
        return { ...p, stage: next };
      });
      const moved = prospects.find(p => p.id === id);
      let next = { ...d, prospects };
      if (moved?.stage === "signé") {
        next = promoteSignedClient(next, moved);
        next = { ...next, prospects: next.prospects.filter(p => p.id !== id) };
      }
      return next;
    });
  };

  const del = (id) => setData(d => ({ ...d, prospects: d.prospects.filter(p => p.id !== id) }));

  return (
    <div>
      <SectionTitle action={<Btn small onClick={() => { setForm({ stage:"contact" }); setModal(true); }}>+ Nouveau prospect</Btn>}>
        🔥 Pipeline Prospects
      </SectionTitle>

      {/* Kanban */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))", gap:12, overflowX:"auto" }}>
        {stages.filter(s => s !== "perdu").map(stage => {
          const items = data.prospects.filter(p => p.stage === stage);
          return (
            <div key={stage}
              style={{ padding:8, borderRadius:14 }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:8 }}>
                <span style={{ fontSize:12, fontWeight:700, color: STAGE_COLOR[stage], textTransform:"uppercase", letterSpacing:.5 }}>
                  {STAGE_LABEL[stage]}
                </span>
                <span style={{ fontSize:11, background: STAGE_COLOR[stage]+"22", color: STAGE_COLOR[stage],
                  borderRadius:50, padding:"1px 8px", fontWeight:700 }}>{items.length}</span>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:10, minHeight:80 }}>
                {items.map(p => (
                  <Card key={p.id} style={{ padding:12, borderLeft:`3px solid ${STAGE_COLOR[stage]}` }}>
                    <div style={{ fontWeight:700, fontSize:13, marginBottom:4 }}>{p.name}</div>
                    <div style={{ fontSize:11, color: C.textM }}>{p.contact}</div>
                    {p.nextAction && <div style={{ fontSize:11, color: C.gray3, marginTop:4 }}>📅 {fmtDate(p.nextAction)}</div>}
                    {p.notes && <div style={{ fontSize:11, color: C.textM, marginTop:6, background: C.gray, borderRadius:6, padding:"4px 8px" }}>{p.notes}</div>}
                    <div style={{ display:"flex", gap:4, marginTop:8, flexWrap:"wrap" }}>
                      <Btn small variant="ghost" onClick={() => moveStage(p.id, -1)} disabled={stage==="contact"}>◀</Btn>
                      <Btn small variant="ghost" onClick={() => moveStage(p.id, 1)} disabled={stage==="négociation"}>▶</Btn>
                      <Btn small variant="ghost" onClick={() => { setForm({...p}); setModal(true); }}>✏️</Btn>
                      <Btn small variant="danger" onClick={() => del(p.id)}>🗑</Btn>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Perdu */}
      {data.prospects.filter(p=>p.stage==="perdu").length > 0 && (
        <Card style={{ marginTop:20, borderLeft:`3px solid ${C.red}` }}>
          <div style={{ fontSize:12, fontWeight:700, color: C.red, marginBottom:10 }}>PROSPECTS PERDUS</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {data.prospects.filter(p=>p.stage==="perdu").map(p => (
              <div key={p.id} style={{ background: C.redL, borderRadius:8, padding:"6px 12px", fontSize:12 }}>
                {p.name} <button onClick={() => del(p.id)} style={{ background:"none",border:"none",cursor:"pointer",color:C.red }}>×</button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {modal && (
        <Modal title={form.id ? "Modifier le prospect" : "Nouveau prospect"} onClose={() => setModal(false)}>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Input label="Nom du restaurant" value={form.name||""} onChange={v=>setForm(f=>({...f,name:v}))} />
            <Input label="Contact" value={form.contact||""} onChange={v=>setForm(f=>({...f,contact:v}))} />
            <Input label="Téléphone" value={form.phone||""} onChange={v=>setForm(f=>({...f,phone:v}))} />
            <Input label="Email" value={form.email||""} onChange={v=>setForm(f=>({...f,email:v}))} />
            <Select label="Étape" value={form.stage||"contact"} onChange={v=>setForm(f=>({...f,stage:v}))}
              options={stages.map(s=>({value:s,label:STAGE_LABEL[s]}))} />
            <Input label="Prochain contact" value={form.nextAction||""} onChange={v=>setForm(f=>({...f,nextAction:v}))} type="date" />
            <Input label="Notes" value={form.notes||""} onChange={v=>setForm(f=>({...f,notes:v}))} />
          </div>
          <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Annuler</Btn>
            <Btn onClick={saveProspect}>{form.id?"Enregistrer":"Ajouter"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── TÂCHES ─────────────────────────────────────────────────────────────────
function Tasks({ data, setData }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});
  const [filter, setFilter] = useState("tout");

  const toggle = (id) => setData(d => ({
    ...d, tasks: d.tasks.map(t => t.id===id ? {...t, done:!t.done} : t)
  }));
  const del = (id) => setData(d => ({ ...d, tasks: d.tasks.filter(t => t.id !== id) }));
  const save = () => {
    if (!form.title || !form.clientId) return;
    setData(d => {
      const tasks = form.id
        ? d.tasks.map(t => t.id===form.id ? form : t)
        : [...d.tasks, { ...form, id: uid(), done: false }];
      return { ...d, tasks };
    });
    setModal(false);
  };

  const tasks = data.tasks.filter(t =>
    filter === "tout" ? true :
    filter === "urgentes" ? !t.done && t.due <= today() :
    filter === "en cours" ? !t.done :
    filter === "terminées" ? t.done : true
  ).sort((a,b) => a.due?.localeCompare(b.due));

  const priorityOrder = { haute:0, moyenne:1, basse:2 };
  tasks.sort((a,b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    return (priorityOrder[a.priority]??2) - (priorityOrder[b.priority]??2);
  });

  return (
    <div>
      <SectionTitle action={<Btn small onClick={() => { setForm({ priority:"moyenne", type:"instagram" }); setModal(true); }}>+ Nouvelle tâche</Btn>}>
        📋 Missions & Tâches
      </SectionTitle>

      {/* Filters */}
      <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
        {["tout","urgentes","en cours","terminées"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding:"6px 14px", borderRadius:50, border:"none", cursor:"pointer", fontSize:12, fontWeight:600,
              background: filter===f ? C.dark : C.gray2, color: filter===f ? C.white : C.textM }}>
            {f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {tasks.length === 0 && <p style={{ color: C.gray3, fontSize:13 }}>Aucune tâche ici.</p>}
        {tasks.map(t => {
          const client = data.clients.find(c => c.id === t.clientId);
          const isLate = !t.done && t.due < today();
          return (
            <Card key={t.id} style={{ display:"flex", alignItems:"center", gap:12, padding:14,
              opacity: t.done ? .6 : 1, borderLeft:`3px solid ${isLate?C.red:t.priority==="haute"?C.orange:C.gray2}` }}>
              <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)}
                style={{ width:18, height:18, cursor:"pointer", accentColor: C.gold }} />
              <span style={{ fontSize:18 }}>{PLATFORM_ICON[t.type]||"📋"}</span>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:600, textDecoration: t.done?"line-through":"none", color: C.text }}>
                  {t.title}
                </div>
                <div style={{ fontSize:11, color: C.gray3, marginTop:2 }}>
                  {client?.name} · {isLate ? <span style={{ color:C.red, fontWeight:700 }}>EN RETARD — </span> : ""}
                  Échéance {fmtDate(t.due)}
                </div>
              </div>
              <Badge label={t.priority} color={t.priority==="haute"?C.red:t.priority==="moyenne"?C.orange:C.gray3} />
              <div style={{ display:"flex", gap:6 }}>
                <Btn small variant="ghost" onClick={() => { setForm({...t}); setModal(true); }}>✏️</Btn>
                <Btn small variant="danger" onClick={() => del(t.id)}>🗑</Btn>
              </div>
            </Card>
          );
        })}
      </div>

      {modal && (
        <Modal title={form.id ? "Modifier la tâche" : "Nouvelle tâche"} onClose={() => setModal(false)}>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Input label="Titre de la tâche" value={form.title||""} onChange={v=>setForm(f=>({...f,title:v}))} />
            <Select label="Client" value={form.clientId||""} onChange={v=>setForm(f=>({...f,clientId:v}))}
              options={[{value:"",label:"Choisir un client"},...data.clients.map(c=>({value:c.id,label:c.name}))]} />
            <Select label="Plateforme" value={form.type||"instagram"} onChange={v=>setForm(f=>({...f,type:v}))}
              options={["instagram","facebook","gmb","rapport","autre"].map(p=>({value:p,label:PLATFORM_ICON[p]+" "+p}))} />
            <Input label="Échéance" value={form.due||""} onChange={v=>setForm(f=>({...f,due:v}))} type="date" />
            <Select label="Priorité" value={form.priority||"moyenne"} onChange={v=>setForm(f=>({...f,priority:v}))}
              options={["haute","moyenne","basse"]} />
          </div>
          <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Annuler</Btn>
            <Btn onClick={save}>{form.id?"Enregistrer":"Ajouter"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── FACTURATION ────────────────────────────────────────────────────────────
function Invoices({ data, setData }) {
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({});

  const total = data.invoices.reduce((s,i) => s + i.amount, 0);
  const paid  = data.invoices.filter(i=>i.status==="payée").reduce((s,i)=>s+i.amount,0);
  const pending = data.invoices.filter(i=>i.status==="en attente").reduce((s,i)=>s+i.amount,0);
  const profile = data.profile || {};
  const updateProfile = (key, value) => setData(d => ({ ...d, profile: { ...d.profile, [key]: value } }));

  const sendInvoiceEmail = (invoice) => {
    const client = data.clients.find(c => c.id === invoice.clientId);
    if (!client?.email) return;
    const subject = `Facture ${invoice.num} - ${profile.companyName}`;
    const body = `Bonjour ${client.contact || client.name},%0D%0A%0D%0AVotre facture n°${invoice.num} de ${fmt(invoice.amount)} est disponible.` +
      `%0D%0ADate d'émission : ${fmtDate(invoice.date)}%0D%0AÉchéance : ${fmtDate(invoice.dueDate)}` +
      `%0D%0A%0D%0AN'hésitez pas à revenir vers moi pour toute question.%0D%0A%0D%0ACordialement,%0D%0A${profile.companyName}`;
    window.location.href = `mailto:${client.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const createMonthlyInvoices = () => {
    setData(d => {
      const month = new Date().toISOString().slice(0, 7);
      const existing = new Set(d.invoices.filter(i => i.date?.slice(0,7) === month).map(i => i.clientId));
      const lastDay = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
      let nextCount = d.invoices.length + 1;
      const newInvoices = d.clients.filter(c => c.status === "actif" && !existing.has(c.id)).map(c => ({
        id: uid(),
        clientId: c.id,
        num: invoiceNumber(nextCount++),
        amount: c.mrr,
        status: "en attente",
        date: `${month}-01`,
        dueDate: `${month}-${String(lastDay).padStart(2, "0")}`,
        desc: `Pack ${c.pack} — ${invoiceMonthLabel(`${month}-01`)}`
      }));
      return newInvoices.length ? { ...d, invoices: [...d.invoices, ...newInvoices] } : d;
    });
  };

  const openInvoicePdf = (invoice) => {
    const client = data.clients.find(c => c.id === invoice.clientId);
    if (!client) return;
    const win = window.open();
    if (!win) return;
    win.document.write(buildInvoiceHtml(invoice, client, profile));
    win.document.close();
  };

  const save = () => {
    if (!form.clientId || !form.amount) return;
    const nextNum = invoiceNumber(data.invoices.length + 1);
    setData(d => {
      const invoices = form.id
        ? d.invoices.map(i => i.id===form.id ? form : i)
        : [...d.invoices, { ...form, id: uid(), num: nextNum, status: form.status||"en attente", date: form.date||today() }];
      return { ...d, invoices };
    });
    setModal(false);
  };

  const markPaid = (id) => setData(d => ({
    ...d, invoices: d.invoices.map(i => i.id===id ? {...i, status:"payée"} : i)
  }));
  const del = (id) => setData(d => ({ ...d, invoices: d.invoices.filter(i => i.id !== id) }));

  return (
    <div>
      <SectionTitle action={<div style={{ display:"flex", gap:8 }}><Btn small onClick={() => { setForm({}); setModal(true); }}>+ Nouvelle facture</Btn><Btn small variant="ghost" onClick={createMonthlyInvoices}>Facturation auto</Btn></div>}>
        💰 Facturation & Revenus
      </SectionTitle>

      <Card style={{ marginBottom:20 }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))", gap:14 }}>
          <Input label="Nom société" value={profile.companyName||""} onChange={v => updateProfile("companyName", v)} />
          <Input label="Adresse" value={profile.address||""} onChange={v => updateProfile("address", v)} />
          <Input label="SIRET" value={profile.siret||""} onChange={v => updateProfile("siret", v)} />
          <Input label="TVA intracom" value={profile.tva||""} onChange={v => updateProfile("tva", v)} />
          <Input label="Email société" value={profile.email||""} onChange={v => updateProfile("email", v)} type="email" />
          <Input label="Téléphone" value={profile.phone||""} onChange={v => updateProfile("phone", v)} />
        </div>
      </Card>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
        {[["Total facturé", fmt(total), C.dark],["Encaissé", fmt(paid), C.green],["En attente", fmt(pending), C.orange]].map(([l,v,c]) => (
          <Card key={l} style={{ borderTop:`3px solid ${c}` }}>
            <div style={{ fontSize:11, color: C.gray3, marginBottom:4 }}>{l}</div>
            <div style={{ fontSize:22, fontWeight:900, color: c }}>{v}</div>
          </Card>
        ))}
      </div>

      <Card>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {data.invoices.sort((a,b)=>b.date?.localeCompare(a.date)).map(inv => {
            const client = data.clients.find(c => c.id === inv.clientId);
            const isPaid = inv.status === "payée";
            return (
              <div key={inv.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 16px",
                background: isPaid ? C.greenL : C.orangeL, borderRadius:12 }}>
                <div style={{ width:36, height:36, borderRadius:8, background: isPaid?C.green:C.orange,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, color:"white" }}>
                  {isPaid ? "✓" : "⏳"}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:13 }}>{client?.name}</div>
                  <div style={{ fontSize:11, color: C.textM }}>{inv.desc} · N°{inv.num}</div>
                  <div style={{ fontSize:11, color: C.gray3 }}>Émise {fmtDate(inv.date)} · Échéance {fmtDate(inv.dueDate)}</div>
                </div>
                <div style={{ fontWeight:900, fontSize:16, color: isPaid?C.green:C.orange }}>{fmt(inv.amount)}</div>
                <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
                  {!isPaid && <Btn small variant="success" onClick={() => markPaid(inv.id)}>Marquer payée</Btn>}
                  <Btn small variant="ghost" onClick={() => openInvoicePdf(inv)}>📄 PDF</Btn>
                  <Btn small variant="ghost" onClick={() => sendInvoiceEmail(inv)} disabled={!data.clients.find(c => c.id === inv.clientId)?.email}>✉️ Email</Btn>
                  <Btn small variant="ghost" onClick={() => { setForm({...inv}); setModal(true); }}>✏️</Btn>
                  <Btn small variant="danger" onClick={() => del(inv.id)}>🗑</Btn>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {modal && (
        <Modal title={form.id?"Modifier la facture":"Nouvelle facture"} onClose={() => setModal(false)}>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Select label="Client" value={form.clientId||""} onChange={v=>setForm(f=>({...f,clientId:v}))}
              options={[{value:"",label:"Choisir"},...data.clients.map(c=>({value:c.id,label:c.name}))]} />
            <Input label="Description" value={form.desc||""} onChange={v=>setForm(f=>({...f,desc:v}))} />
            <Input label="Montant (€)" value={form.amount||""} onChange={v=>setForm(f=>({...f,amount:+v}))} type="number" />
            <Input label="Date émission" value={form.date||today()} onChange={v=>setForm(f=>({...f,date:v}))} type="date" />
            <Input label="Date échéance" value={form.dueDate||""} onChange={v=>setForm(f=>({...f,dueDate:v}))} type="date" />
            <Select label="Statut" value={form.status||"en attente"} onChange={v=>setForm(f=>({...f,status:v}))}
              options={["en attente","payée","annulée"]} />
          </div>
          <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Annuler</Btn>
            <Btn onClick={save}>{form.id?"Enregistrer":"Créer"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── CALENDRIER ÉDITORIAL ───────────────────────────────────────────────────
function Editorial({ data, setData }) {
  const [modal, setModal] = useState(false);
  const [form, setForm]   = useState({});
  const [week, setWeek]   = useState(0);

  const getWeekDates = (offset) => {
    const now = new Date(); now.setDate(now.getDate() - now.getDay() + 1 + offset*7);
    return Array.from({length:7}, (_,i) => {
      const d = new Date(now); d.setDate(now.getDate()+i);
      return d.toISOString().slice(0,10);
    });
  };
  const weekDays = getWeekDates(week);
  const DAY_LABELS = ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"];

  const save = () => {
    if (!form.date || !form.content || !form.clientId) return;
    setData(d => {
      const calendar = form.id
        ? d.calendar.map(e => e.id===form.id ? form : e)
        : [...d.calendar, { ...form, id: uid(), status:"prévu" }];
      return { ...d, calendar };
    });
    setModal(false);
  };

  const toggleStatus = (id) => setData(d => ({
    ...d, calendar: d.calendar.map(e => e.id===id ? {...e, status: e.status==="prévu"?"publié":"prévu"} : e)
  }));
  const del = (id) => setData(d => ({ ...d, calendar: d.calendar.filter(e => e.id!==id) }));

  return (
    <div>
      <SectionTitle action={<Btn small onClick={() => { setForm({ date: today(), platform:"instagram", status:"prévu" }); setModal(true); }}>+ Nouveau post</Btn>}>
        📅 Calendrier Éditorial
      </SectionTitle>

      {/* Week nav */}
      <div style={{ display:"flex", gap:10, alignItems:"center", marginBottom:16 }}>
        <Btn small variant="ghost" onClick={() => setWeek(w=>w-1)}>← Semaine précédente</Btn>
        <span style={{ fontSize:13, fontWeight:700, color: C.dark }}>
          {fmtDate(weekDays[0])} — {fmtDate(weekDays[6])}
        </span>
        <Btn small variant="ghost" onClick={() => setWeek(w=>w+1)}>Semaine suivante →</Btn>
        {week !== 0 && <Btn small variant="ghost" onClick={() => setWeek(0)}>Aujourd'hui</Btn>}
      </div>

      {/* Calendar grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:8, overflowX:"auto" }}>
        {weekDays.map((date, i) => {
          const isToday = date === today();
          const posts = data.calendar.filter(e => e.date === date);
          return (
            <div key={date}>
              <div style={{ textAlign:"center", marginBottom:6 }}>
                <div style={{ fontSize:11, fontWeight:700, color: C.gray3 }}>{DAY_LABELS[i]}</div>
                <div style={{ fontSize:16, fontWeight:800, width:30, height:30, borderRadius:"50%", margin:"2px auto",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  background: isToday ? C.gold : "transparent", color: isToday ? C.dark : C.text }}>
                  {new Date(date).getDate()}
                </div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:5, minHeight:80 }}>
                {posts.map(p => {
                  const client = data.clients.find(c => c.id === p.clientId);
                  return (
                    <div key={p.id} style={{ borderRadius:8, padding:"6px 8px", fontSize:11,
                      background: (PLATFORM_COLOR[p.platform]||C.gray3)+"22",
                      borderLeft:`3px solid ${PLATFORM_COLOR[p.platform]||C.gray3}`,
                      opacity: p.status==="publié" ? .6 : 1, cursor:"pointer" }}
                      onClick={() => { setForm({...p}); setModal(true); }}>
                      <div style={{ fontWeight:700 }}>{PLATFORM_ICON[p.platform]} {p.platform}</div>
                      <div style={{ color: C.textM, marginTop:2 }}>{client?.name?.split(" ")[0]}</div>
                      <div style={{ color: C.text, marginTop:2, lineHeight:1.3 }}>{p.content?.slice(0,40)}{p.content?.length>40?"...":""}</div>
                      {p.status==="publié" && <div style={{ color: C.green, fontWeight:700, marginTop:2 }}>✓ Publié</div>}
                    </div>
                  );
                })}
                <button onClick={() => { setForm({ date, platform:"instagram", status:"prévu" }); setModal(true); }}
                  style={{ background:"none", border:`1px dashed ${C.gray2}`, borderRadius:8, padding:"4px", cursor:"pointer",
                    fontSize:11, color: C.gray3, marginTop:"auto" }}>
                  + Ajouter
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Liste posts de la semaine */}
      <Card style={{ marginTop:20 }}>
        <div style={{ fontSize:13, fontWeight:700, marginBottom:12 }}>Posts de la semaine</div>
        {data.calendar.filter(e => weekDays.includes(e.date)).length === 0
          ? <p style={{ fontSize:13, color: C.gray3 }}>Aucun post planifié cette semaine.</p>
          : data.calendar.filter(e => weekDays.includes(e.date))
              .sort((a,b)=>a.date.localeCompare(b.date))
              .map(p => {
                const client = data.clients.find(c => c.id === p.clientId);
                return (
                  <div key={p.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0",
                    borderBottom:`1px solid ${C.gray}` }}>
                    <div style={{ width:36, height:36, borderRadius:8,
                      background: (PLATFORM_COLOR[p.platform]||C.gray3)+"22",
                      display:"flex", alignItems:"center", justifyContent:"center", fontSize:18 }}>
                      {PLATFORM_ICON[p.platform]}
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:600 }}>{p.content}</div>
                      <div style={{ fontSize:11, color: C.gray3 }}>{client?.name} · {fmtDate(p.date)} · {p.platform}</div>
                    </div>
                    <Badge label={p.status} color={p.status==="publié"?C.green:C.orange} />
                    <div style={{ display:"flex", gap:6 }}>
                      <Btn small variant={p.status==="publié"?"ghost":"success"} onClick={() => toggleStatus(p.id)}>
                        {p.status==="publié"?"↩ Dépublier":"✓ Publié"}
                      </Btn>
                      <Btn small variant="danger" onClick={() => del(p.id)}>🗑</Btn>
                    </div>
                  </div>
                );
              })
        }
      </Card>

      {modal && (
        <Modal title={form.id?"Modifier le post":"Nouveau post"} onClose={() => setModal(false)}>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Select label="Client" value={form.clientId||""} onChange={v=>setForm(f=>({...f,clientId:v}))}
              options={[{value:"",label:"Choisir"},...data.clients.map(c=>({value:c.id,label:c.name}))]} />
            <Select label="Plateforme" value={form.platform||"instagram"} onChange={v=>setForm(f=>({...f,platform:v}))}
              options={["instagram","facebook","gmb","tiktok"].map(p=>({value:p,label:PLATFORM_ICON[p]+" "+p}))} />
            <Input label="Date de publication" value={form.date||today()} onChange={v=>setForm(f=>({...f,date:v}))} type="date" />
            <Input label="Contenu / Idée" value={form.content||""} onChange={v=>setForm(f=>({...f,content:v}))} />
            <Select label="Statut" value={form.status||"prévu"} onChange={v=>setForm(f=>({...f,status:v}))}
              options={["prévu","en création","publié"]} />
          </div>
          <div style={{ display:"flex", gap:10, marginTop:20, justifyContent:"flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Annuler</Btn>
            <Btn onClick={save}>{form.id?"Enregistrer":"Planifier"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── MAIN APP ───────────────────────────────────────────────────────────────
const TABS = [
  { id:"dashboard", label:"Dashboard",   icon:"🏠" },
  { id:"clients",   label:"Clients",     icon:"👥" },
  { id:"pipeline",  label:"Pipeline",    icon:"🔥" },
  { id:"tasks",     label:"Missions",    icon:"📋" },
  { id:"invoices",  label:"Facturation", icon:"💰" },
  { id:"editorial", label:"Calendrier",  icon:"📅" },
];

export default function App() {
  const [tab, setTab]     = useState("dashboard");
  const [data, setDataRaw] = useState(null);
  const [saving, setSaving] = useState(false);

  // Load from storage on mount and create invoices for current month if needed
  useEffect(() => {
    (async () => {
      const stored = await load("crm_data");
      const initial = stored || SEED;
      const next = ensureMonthlyInvoices(initial);
      setDataRaw(next);
      if (next !== initial) {
        save("crm_data", next);
      }
    })();
  }, []);

  // Save to storage whenever data changes
  const setData = useCallback((updater) => {
    setDataRaw(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      setSaving(true);
      save("crm_data", next).then(() => setTimeout(() => setSaving(false), 800));
      return next;
    });
  }, []);

  if (!data) return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100vh",
      background: C.dark, color: C.gold, fontSize:18, fontWeight:700 }}>
      Chargement de ForkDigital CRM…
    </div>
  );

  const props = { data, setData };

  return (
    <div style={{ minHeight:"100vh", background: C.gray, fontFamily:"'DM Sans',system-ui,sans-serif", color: C.text, overflowY: "scroll" }}>
      {/* Top nav */}
      <div style={{ background: C.dark, position:"sticky", top:0, zIndex:50,
        boxShadow:"0 2px 12px rgba(0,0,0,.3)", minHeight:112 }}>
        <div style={{ maxWidth:1200, margin:"0 auto", padding:"0 16px",
          display:"flex", alignItems:"center", justifyContent:"space-between", minHeight:56 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, padding:"14px 0" }}>
            <span style={{ fontSize:20 }}>🍽️</span>
            <span style={{ fontWeight:900, fontSize:17, color: C.white }}>
              Fork<span style={{ color: C.gold }}>Digital</span> <span style={{ fontSize:11, color: C.gray3, fontWeight:400 }}>CRM</span>
            </span>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            {saving && <span style={{ fontSize:11, color: C.gold }}>💾 Sauvegarde…</span>}
          </div>
        </div>
        {/* Nav tabs */}
        <div style={{ display:"flex", overflowX:"auto", borderTop:`1px solid ${C.dark3}`, minHeight:52, alignItems:"center" }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              style={{ padding:"10px 18px", background:"none", border:"none", cursor:"pointer",
                borderBottom: tab===t.id ? `2px solid ${C.gold}` : "2px solid transparent",
                color: tab===t.id ? C.gold : "rgba(255,255,255,.6)",
                fontWeight: tab===t.id ? 700 : 400, fontSize:13, whiteSpace:"nowrap",
                display:"flex", alignItems:"center", gap:5, transition:"all .15s" }}>
              <span>{t.icon}</span>
              <span style={{ display: window.innerWidth < 500 ? "none" : "inline" }}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth:1200, margin:"0 auto", padding:"24px 16px" }}>
        {tab === "dashboard" && <Dashboard {...props} />}
        {tab === "clients"   && <Clients   {...props} />}
        {tab === "pipeline"  && <Pipeline  {...props} />}
        {tab === "tasks"     && <Tasks     {...props} />}
        {tab === "invoices"  && <Invoices  {...props} />}
        {tab === "editorial" && <Editorial {...props} />}
      </div>
    </div>
  );
}
