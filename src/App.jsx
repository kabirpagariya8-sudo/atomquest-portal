import { useState, useEffect, useCallback } from "react";

// ─── Seed Data ────────────────────────────────────────────────────────────────
const THRUST_AREAS = [
  "Revenue Growth", "Cost Optimisation", "Customer Experience",
  "Operational Excellence", "People & Culture", "Innovation & Technology",
  "Safety & Compliance", "Quality Improvement"
];

const UOM_TYPES = ["Min (Numeric/%)", "Max (Numeric/%)", "Timeline", "Zero-based"];

const INITIAL_USERS = [
  { id: "emp1", name: "Aryan Mehta",    email: "aryan@atomberg.com",   role: "employee", managerId: "mgr1", dept: "Sales" },
  { id: "emp2", name: "Priya Sharma",   email: "priya@atomberg.com",   role: "employee", managerId: "mgr1", dept: "Sales" },
  { id: "emp3", name: "Karan Gupta",    email: "karan@atomberg.com",   role: "employee", managerId: "mgr2", dept: "Operations" },
  { id: "mgr1", name: "Rohit Verma",    email: "rohit@atomberg.com",   role: "manager",  managerId: "adm1", dept: "Sales" },
  { id: "mgr2", name: "Sneha Iyer",     email: "sneha@atomberg.com",   role: "manager",  managerId: "adm1", dept: "Operations" },
  { id: "adm1", name: "HR Admin",       email: "admin@atomberg.com",   role: "admin",    managerId: null,   dept: "HR" },
];

const QUARTERS = ["Q1 (July)", "Q2 (October)", "Q3 (January)", "Q4/Annual (March-April)"];

function computeScore(uom, target, achievement) {
  if (!achievement || !target) return null;
  if (uom === "Min (Numeric/%)") return Math.min(100, Math.round((achievement / target) * 100));
  if (uom === "Max (Numeric/%)") return Math.min(100, Math.round((target / achievement) * 100));
  if (uom === "Zero-based") return achievement == 0 ? 100 : 0;
  if (uom === "Timeline") return achievement <= target ? 100 : Math.max(0, Math.round((target / achievement) * 100));
  return null;
}

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 16 }) => {
  const icons = {
    target: "🎯", check: "✅", clock: "⏰", user: "👤", users: "👥",
    admin: "⚙️", logout: "🚪", plus: "➕", trash: "🗑️", edit: "✏️",
    lock: "🔒", unlock: "🔓", send: "📤", approve: "✔️", reject: "↩️",
    chart: "📊", export: "📥", bell: "🔔", eye: "👁️", shield: "🛡️",
    flag: "🚩", share: "🔗", warning: "⚠️", info: "ℹ️", dash: "📋"
  };
  return <span style={{ fontSize: size }}>{icons[name] || "•"}</span>;
};

// ─── Pill / Badge ─────────────────────────────────────────────────────────────
const Badge = ({ label, color }) => {
  const colors = {
    green:  { bg: "#d1fae5", text: "#065f46", border: "#6ee7b7" },
    yellow: { bg: "#fef9c3", text: "#713f12", border: "#fde047" },
    red:    { bg: "#fee2e2", text: "#7f1d1d", border: "#fca5a5" },
    blue:   { bg: "#dbeafe", text: "#1e3a8a", border: "#93c5fd" },
    gray:   { bg: "#f3f4f6", text: "#374151", border: "#d1d5db" },
    purple: { bg: "#ede9fe", text: "#4c1d95", border: "#c4b5fd" },
  };
  const c = colors[color] || colors.gray;
  return (
    <span style={{
      background: c.bg, color: c.text, border: `1px solid ${c.border}`,
      borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 700,
      letterSpacing: 0.5, textTransform: "uppercase", whiteSpace: "nowrap"
    }}>{label}</span>
  );
};

const statusBadge = (s) => {
  if (s === "Approved") return <Badge label="Approved" color="green" />;
  if (s === "Pending Approval") return <Badge label="Pending" color="yellow" />;
  if (s === "Draft") return <Badge label="Draft" color="gray" />;
  if (s === "Returned") return <Badge label="Returned" color="red" />;
  if (s === "Completed") return <Badge label="Completed" color="green" />;
  if (s === "On Track") return <Badge label="On Track" color="blue" />;
  if (s === "Not Started") return <Badge label="Not Started" color="gray" />;
  return <Badge label={s} color="gray" />;
};

// ─── Progress Bar ─────────────────────────────────────────────────────────────
const ProgressBar = ({ pct, color = "#2563eb" }) => (
  <div style={{ background: "#e5e7eb", borderRadius: 8, height: 8, overflow: "hidden" }}>
    <div style={{
      width: `${Math.min(100, Math.max(0, pct || 0))}%`,
      background: pct >= 80 ? "#16a34a" : pct >= 50 ? "#d97706" : color,
      height: "100%", borderRadius: 8, transition: "width 0.6s ease"
    }} />
  </div>
);

// ─── Card ─────────────────────────────────────────────────────────────────────
const Card = ({ children, style = {} }) => (
  <div style={{
    background: "#fff", borderRadius: 14, boxShadow: "0 1px 4px rgba(0,0,0,0.07), 0 4px 16px rgba(0,0,0,0.05)",
    padding: 24, marginBottom: 16, ...style
  }}>{children}</div>
);

// ─── Modal ────────────────────────────────────────────────────────────────────
const Modal = ({ open, onClose, title, children, width = 640 }) => {
  if (!open) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)",
      zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center"
    }} onClick={onClose}>
      <div style={{
        background: "#fff", borderRadius: 18, padding: 32, width, maxWidth: "95vw",
        maxHeight: "90vh", overflowY: "auto", boxShadow: "0 24px 64px rgba(0,0,0,0.2)"
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#0f172a" }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#64748b" }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── Input helpers ────────────────────────────────────────────────────────────
const Input = ({ label, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>}
    <input style={{
      width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #e2e8f0",
      fontSize: 14, outline: "none", boxSizing: "border-box",
      fontFamily: "inherit", color: "#0f172a", background: "#f8fafc"
    }} {...props} />
  </div>
);

const Select = ({ label, options, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>}
    <select style={{
      width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #e2e8f0",
      fontSize: 14, outline: "none", boxSizing: "border-box", background: "#f8fafc",
      fontFamily: "inherit", color: "#0f172a"
    }} {...props}>
      {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
    </select>
  </div>
);

const Textarea = ({ label, ...props }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>}
    <textarea style={{
      width: "100%", padding: "9px 12px", borderRadius: 8, border: "1.5px solid #e2e8f0",
      fontSize: 14, outline: "none", boxSizing: "border-box", minHeight: 80,
      fontFamily: "inherit", color: "#0f172a", background: "#f8fafc", resize: "vertical"
    }} {...props} />
  </div>
);

const Btn = ({ children, onClick, variant = "primary", style = {}, disabled = false }) => {
  const variants = {
    primary:  { background: "#2563eb", color: "#fff", border: "none" },
    success:  { background: "#16a34a", color: "#fff", border: "none" },
    danger:   { background: "#dc2626", color: "#fff", border: "none" },
    warning:  { background: "#d97706", color: "#fff", border: "none" },
    ghost:    { background: "#f1f5f9", color: "#334155", border: "1px solid #e2e8f0" },
    outline:  { background: "transparent", color: "#2563eb", border: "1.5px solid #2563eb" },
  };
  const v = variants[variant] || variants.primary;
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...v, padding: "9px 18px", borderRadius: 8, fontSize: 13, fontWeight: 600,
      cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1,
      display: "inline-flex", alignItems: "center", gap: 6, transition: "opacity 0.2s",
      fontFamily: "inherit", ...style
    }}>{children}</button>
  );
};

// ══════════════════════════════════════════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════════════════════════════════════════
export default function App() {
  const [users]          = useState(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState(null);
  const [goals, setGoals]             = useState([]);
  const [checkIns, setCheckIns]       = useState([]);
  const [auditLog, setAuditLog]       = useState([]);
  const [sharedGoals, setSharedGoals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab]     = useState("dashboard");
  const [toast, setToast]             = useState(null);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [checkInModal, setCheckInModal] = useState(null);
  const [showSharedGoalForm, setShowSharedGoalForm] = useState(false);

  const addAudit = useCallback((action, detail, by) => {
    setAuditLog(l => [{
      id: Date.now(), action, detail, by,
      time: new Date().toLocaleString()
    }, ...l]);
  }, []);

  const notify = useCallback((userId, msg) => {
    setNotifications(n => [{ id: Date.now(), userId, msg, read: false, time: new Date().toLocaleString() }, ...n]);
  }, []);

  const showToast = (msg, color = "#16a34a") => {
    setToast({ msg, color });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Login Screen ─────────────────────────────────────────────────────────────
  if (!currentUser) return (
    <div style={{
      minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #1d4ed8 100%)",
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif"
    }}>
      <div style={{ width: 420, background: "#fff", borderRadius: 20, padding: 40, boxShadow: "0 32px 80px rgba(0,0,0,0.35)" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>⚡</div>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, color: "#0f172a", letterSpacing: -1 }}>AtomQuest Portal</h1>
          <p style={{ color: "#64748b", fontSize: 13, marginTop: 6 }}>Goal Setting & Tracking — AtomBerg</p>
        </div>
        <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 12, textAlign: "center" }}>Select a role to demo:</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {users.map(u => (
            <button key={u.id} onClick={() => { setCurrentUser(u); setActiveTab("dashboard"); }} style={{
              background: u.role === "admin" ? "#0f172a" : u.role === "manager" ? "#1e3a8a" : "#2563eb",
              color: "#fff", border: "none", borderRadius: 10, padding: "12px 18px",
              fontSize: 14, fontWeight: 600, cursor: "pointer", textAlign: "left",
              display: "flex", justifyContent: "space-between", alignItems: "center"
            }}>
              <span>{u.name}</span>
              <span style={{ fontSize: 11, opacity: 0.7, textTransform: "capitalize" }}>
                {u.role} · {u.dept}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const myGoals        = goals.filter(g => g.ownerId === currentUser.id);
  const teamGoals      = goals.filter(g => users.find(u => u.id === g.ownerId)?.managerId === currentUser.id);
  const myNotifs       = notifications.filter(n => n.userId === currentUser.id && !n.read);
  const allEmployees   = users.filter(u => u.role === "employee");

  const tabs = {
    employee: ["dashboard", "my-goals", "check-ins", "notifications"],
    manager:  ["dashboard", "team-goals", "check-ins", "reports", "notifications"],
    admin:    ["dashboard", "all-goals", "users", "reports", "audit", "notifications"],
  }[currentUser.role] || [];

  const tabLabels = {
    "dashboard":    ["📋", "Dashboard"],
    "my-goals":     ["🎯", "My Goals"],
    "team-goals":   ["👥", "Team Goals"],
    "all-goals":    ["🗂️", "All Goals"],
    "check-ins":    ["📝", "Check-ins"],
    "reports":      ["📊", "Reports"],
    "users":        ["👤", "Users"],
    "audit":        ["🛡️", "Audit Trail"],
    "notifications":["🔔", `Notifications${myNotifs.length ? ` (${myNotifs.length})` : ""}`],
  };

  // ── Sidebar ───────────────────────────────────────────────────────────────
  const Sidebar = () => (
    <div style={{
      width: 220, background: "#0f172a", minHeight: "100vh", padding: "24px 0",
      display: "flex", flexDirection: "column", flexShrink: 0
    }}>
      <div style={{ padding: "0 20px 24px", borderBottom: "1px solid #1e293b" }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#fff", letterSpacing: -0.5 }}>⚡ AtomQuest</div>
        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>Goal Tracking Portal</div>
      </div>
      <div style={{ padding: "12px 12px", flex: 1 }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setActiveTab(t)} style={{
            display: "flex", alignItems: "center", gap: 10, width: "100%",
            background: activeTab === t ? "#1e3a8a" : "transparent",
            color: activeTab === t ? "#fff" : "#94a3b8",
            border: "none", borderRadius: 8, padding: "10px 12px",
            fontSize: 13, fontWeight: activeTab === t ? 700 : 500,
            cursor: "pointer", marginBottom: 2, textAlign: "left", transition: "all 0.15s"
          }}>
            <span>{tabLabels[t][0]}</span>
            <span>{tabLabels[t][1]}</span>
            {t === "notifications" && myNotifs.length > 0 && (
              <span style={{ marginLeft: "auto", background: "#dc2626", color: "#fff", borderRadius: 10, fontSize: 10, padding: "1px 6px" }}>{myNotifs.length}</span>
            )}
          </button>
        ))}
      </div>
      <div style={{ padding: "12px 16px", borderTop: "1px solid #1e293b" }}>
        <div style={{ color: "#94a3b8", fontSize: 12, marginBottom: 4 }}>Signed in as</div>
        <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>{currentUser.name}</div>
        <div style={{ color: "#64748b", fontSize: 11, textTransform: "capitalize" }}>{currentUser.role} · {currentUser.dept}</div>
        <button onClick={() => setCurrentUser(null)} style={{
          marginTop: 12, background: "#1e293b", color: "#94a3b8", border: "none",
          borderRadius: 6, padding: "6px 12px", fontSize: 12, cursor: "pointer", width: "100%"
        }}>🚪 Sign Out</button>
      </div>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────────
  //  EMPLOYEE: Goal Form
  // ─────────────────────────────────────────────────────────────────────────────
  const GoalForm = ({ onClose }) => {
    const [rows, setRows] = useState([{
      id: Date.now(), thrustArea: THRUST_AREAS[0], title: "", description: "",
      uom: UOM_TYPES[0], target: "", weightage: 10, isShared: false
    }]);
    const [error, setError] = useState("");

    const totalW = rows.reduce((s, r) => s + Number(r.weightage || 0), 0);

    const addRow = () => {
      if (rows.length >= 8) return setError("Maximum 8 goals per employee.");
      setRows([...rows, {
        id: Date.now(), thrustArea: THRUST_AREAS[0], title: "", description: "",
        uom: UOM_TYPES[0], target: "", weightage: 10, isShared: false
      }]);
    };

    const update = (id, field, val) => setRows(rows.map(r => r.id === id ? { ...r, [field]: val } : r));
    const remove = (id) => setRows(rows.filter(r => r.id !== id));

    const submit = () => {
      if (!rows.every(r => r.title.trim())) return setError("All goals need a title.");
      if (rows.some(r => Number(r.weightage) < 10)) return setError("Each goal must have at least 10% weightage.");
      if (totalW !== 100) return setError(`Total weightage must be 100%. Currently ${totalW}%.`);
      if (rows.length > 8) return setError("Maximum 8 goals allowed.");

      const newGoals = rows.map(r => ({
        ...r, id: Date.now() + Math.random(), ownerId: currentUser.id,
        ownerName: currentUser.name, status: "Draft",
        checkIns: {}, createdAt: new Date().toLocaleString()
      }));
      setGoals(g => [...g, ...newGoals]);
      addAudit("Goal Sheet Created", `${rows.length} goals by ${currentUser.name}`, currentUser.name);
      showToast("Goal sheet saved as Draft!");
      onClose();
    };

    const submitForApproval = () => {
      if (!rows.every(r => r.title.trim())) return setError("All goals need a title.");
      if (rows.some(r => Number(r.weightage) < 10)) return setError("Each goal must have at least 10% weightage.");
      if (totalW !== 100) return setError(`Total weightage must be 100%. Currently ${totalW}%.`);
      if (rows.length > 8) return setError("Maximum 8 goals allowed.");

      const mgr = users.find(u => u.id === currentUser.managerId);
      const newGoals = rows.map(r => ({
        ...r, id: Date.now() + Math.random(), ownerId: currentUser.id,
        ownerName: currentUser.name, status: "Pending Approval",
        checkIns: {}, createdAt: new Date().toLocaleString()
      }));
      setGoals(g => [...g, ...newGoals]);
      if (mgr) notify(mgr.id, `${currentUser.name} submitted a goal sheet for approval.`);
      addAudit("Goal Sheet Submitted", `${rows.length} goals by ${currentUser.name}`, currentUser.name);
      showToast("Goal sheet submitted for approval! 📤", "#2563eb");
      onClose();
    };

    return (
      <div>
        {error && <div style={{ background: "#fee2e2", color: "#dc2626", padding: "10px 14px", borderRadius: 8, marginBottom: 16, fontSize: 13 }}>⚠️ {error}</div>}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <span style={{ fontSize: 13, color: totalW === 100 ? "#16a34a" : "#dc2626", fontWeight: 700 }}>
            Total Weightage: {totalW}% {totalW === 100 ? "✓" : `(need ${100 - totalW}% more)`}
          </span>
          <Btn onClick={addRow} variant="ghost" disabled={rows.length >= 8}><Icon name="plus" /> Add Goal</Btn>
        </div>
        {rows.map((r, i) => (
          <div key={r.id} style={{ border: "1.5px solid #e2e8f0", borderRadius: 12, padding: 16, marginBottom: 12, background: "#f8fafc" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontWeight: 700, fontSize: 13, color: "#1e3a8a" }}>Goal #{i + 1}</span>
              {rows.length > 1 && <button onClick={() => remove(r.id)} style={{ background: "none", border: "none", color: "#dc2626", cursor: "pointer", fontSize: 18 }}>×</button>}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
              <Select label="Thrust Area" value={r.thrustArea} options={THRUST_AREAS} onChange={e => update(r.id, "thrustArea", e.target.value)} />
              <Select label="Unit of Measure" value={r.uom} options={UOM_TYPES} onChange={e => update(r.id, "uom", e.target.value)} />
            </div>
            <Input label="Goal Title" value={r.title} placeholder="e.g. Increase Sales Revenue" onChange={e => update(r.id, "title", e.target.value)} />
            <Input label="Description" value={r.description} placeholder="Brief description…" onChange={e => update(r.id, "description", e.target.value)} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
              <Input label="Target" type={r.uom === "Timeline" ? "date" : "number"} value={r.target} onChange={e => update(r.id, "target", e.target.value)} />
              <Input label="Weightage (%)" type="number" min="10" max="100" value={r.weightage} onChange={e => update(r.id, "weightage", Number(e.target.value))} />
            </div>
          </div>
        ))}
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
          <Btn onClick={submit} variant="ghost">💾 Save Draft</Btn>
          <Btn onClick={submitForApproval} variant="primary">📤 Submit for Approval</Btn>
        </div>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  EMPLOYEE: Check-in Update Modal
  // ─────────────────────────────────────────────────────────────────────────────
  const CheckInModal = ({ goal, quarter, onClose }) => {
    const existing = checkIns.find(c => c.goalId === goal.id && c.quarter === quarter);
    const [achievement, setAchievement] = useState(existing?.achievement ?? "");
    const [status, setStatus] = useState(existing?.status ?? "Not Started");

    const save = () => {
      const score = computeScore(goal.uom, goal.target, achievement);
      const entry = {
        id: existing?.id ?? Date.now(),
        goalId: goal.id, quarter, achievement, status, score,
        updatedBy: currentUser.name, updatedAt: new Date().toLocaleString()
      };
      setCheckIns(prev => existing
        ? prev.map(c => c.id === existing.id ? entry : c)
        : [...prev, entry]
      );
      const mgr = users.find(u => u.id === currentUser.managerId);
      if (mgr) notify(mgr.id, `${currentUser.name} updated ${quarter} check-in for "${goal.title}".`);
      addAudit("Check-in Updated", `${goal.title} — ${quarter} by ${currentUser.name}`, currentUser.name);
      showToast("Check-in saved!");
      onClose();
    };

    return (
      <div>
        <p style={{ color: "#64748b", fontSize: 13, marginBottom: 16 }}>Goal: <strong>{goal.title}</strong> | UoM: {goal.uom} | Target: {goal.target}</p>
        <Select label="Status" value={status} options={["Not Started", "On Track", "Completed"]} onChange={e => setStatus(e.target.value)} />
        <Input label={goal.uom === "Timeline" ? "Actual Completion Date" : "Actual Achievement"}
          type={goal.uom === "Timeline" ? "date" : "number"} value={achievement} onChange={e => setAchievement(e.target.value)} />
        {achievement && goal.target && (
          <div style={{ background: "#f0fdf4", borderRadius: 8, padding: "10px 14px", marginBottom: 14, fontSize: 13 }}>
            Computed Score: <strong>{computeScore(goal.uom, goal.target, achievement) ?? "—"}%</strong>
          </div>
        )}
        <Btn onClick={save} variant="primary">💾 Save Check-in</Btn>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  MANAGER: Approval Panel
  // ─────────────────────────────────────────────────────────────────────────────
  const ApprovalPanel = ({ goal }) => {
    const [editTarget, setEditTarget]     = useState(goal.target);
    const [editWeightage, setEditWeightage] = useState(goal.weightage);
    const [comment, setComment]           = useState("");

    const approve = () => {
      setGoals(gs => gs.map(g => g.id === goal.id
        ? { ...g, status: "Approved", locked: true, target: editTarget, weightage: editWeightage }
        : g
      ));
      notify(goal.ownerId, `Your goal "${goal.title}" was approved by ${currentUser.name}.`);
      addAudit("Goal Approved", `"${goal.title}" by ${currentUser.name}`, currentUser.name);
      showToast("Goal approved and locked! 🔒", "#16a34a");
    };

    const returnForRework = () => {
      setGoals(gs => gs.map(g => g.id === goal.id
        ? { ...g, status: "Returned", managerComment: comment }
        : g
      ));
      notify(goal.ownerId, `Your goal "${goal.title}" was returned for rework. Comment: "${comment}"`);
      addAudit("Goal Returned", `"${goal.title}" by ${currentUser.name}`, currentUser.name);
      showToast("Goal returned for rework. ↩️", "#d97706");
    };

    return (
      <div style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 16, marginBottom: 12, background: "#f8fafc" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>{goal.title}</div>
            <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>{goal.ownerName} · {goal.thrustArea} · {goal.uom}</div>
          </div>
          {statusBadge(goal.status)}
        </div>
        {goal.status === "Pending Approval" && (
          <div style={{ marginTop: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
              <Input label="Edit Target" type={goal.uom === "Timeline" ? "date" : "number"} value={editTarget} onChange={e => setEditTarget(e.target.value)} />
              <Input label="Edit Weightage (%)" type="number" value={editWeightage} onChange={e => setEditWeightage(Number(e.target.value))} />
            </div>
            <Textarea label="Comment (for return)" value={comment} onChange={e => setComment(e.target.value)} />
            <div style={{ display: "flex", gap: 8 }}>
              <Btn onClick={approve} variant="success">✔️ Approve</Btn>
              <Btn onClick={returnForRework} variant="warning" disabled={!comment}>↩️ Return for Rework</Btn>
            </div>
          </div>
        )}
        {goal.status === "Approved" && (
          <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 6, color: "#16a34a", fontSize: 12 }}>
            🔒 Locked — Target: <strong>{goal.target}</strong> | Weightage: <strong>{goal.weightage}%</strong>
          </div>
        )}
        {goal.managerComment && (
          <div style={{ marginTop: 8, background: "#fef9c3", padding: "8px 12px", borderRadius: 6, fontSize: 12, color: "#713f12" }}>
            Manager comment: {goal.managerComment}
          </div>
        )}
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  SHARED GOALS PUSH (Admin/Manager)
  // ─────────────────────────────────────────────────────────────────────────────
  const SharedGoalForm = ({ onClose }) => {
    const [title, setTitle]       = useState("");
    const [thrustArea, setThrust] = useState(THRUST_AREAS[0]);
    const [uom, setUom]           = useState(UOM_TYPES[0]);
    const [target, setTarget]     = useState("");
    const [recipients, setRecips] = useState([]);
    const targets = currentUser.role === "admin"
      ? allEmployees
      : allEmployees.filter(u => u.managerId === currentUser.id);

    const toggle = (id) => setRecips(r => r.includes(id) ? r.filter(x => x !== id) : [...r, id]);

    const push = () => {
      if (!title || !target || recipients.length === 0) return;
      const base = { id: Date.now() + Math.random(), title, thrustArea, uom, target, isShared: true, lockedFields: ["title", "target"] };
      recipients.forEach(rid => {
        const emp = users.find(u => u.id === rid);
        setGoals(g => [...g, { ...base, id: Date.now() + Math.random(), ownerId: rid, ownerName: emp?.name, status: "Draft", checkIns: {}, weightage: 10 }]);
        notify(rid, `A shared departmental goal "${title}" was pushed to your goal sheet.`);
      });
      addAudit("Shared Goal Pushed", `"${title}" to ${recipients.length} employees`, currentUser.name);
      showToast(`Shared goal pushed to ${recipients.length} employees! 🔗`, "#2563eb");
      onClose();
    };

    return (
      <div>
        <Input label="Goal Title (read-only for recipients)" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Department Safety Target" />
        <Select label="Thrust Area" value={thrustArea} options={THRUST_AREAS} onChange={e => setThrust(e.target.value)} />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
          <Select label="Unit of Measure" value={uom} options={UOM_TYPES} onChange={e => setUom(e.target.value)} />
          <Input label="Target (read-only for recipients)" value={target} onChange={e => setTarget(e.target.value)} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#475569", marginBottom: 8, textTransform: "uppercase", letterSpacing: 0.5 }}>Recipients</label>
          {targets.map(u => (
            <label key={u.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, cursor: "pointer", fontSize: 13 }}>
              <input type="checkbox" checked={recipients.includes(u.id)} onChange={() => toggle(u.id)} />
              {u.name} ({u.dept})
            </label>
          ))}
        </div>
        <Btn onClick={push} variant="primary">🔗 Push Shared Goal</Btn>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  REPORT EXPORT
  // ─────────────────────────────────────────────────────────────────────────────
  const exportCSV = () => {
    const rows = [["Employee", "Goal", "Thrust Area", "UoM", "Target", "Status", ...QUARTERS.map(q => q + " Achievement"), ...QUARTERS.map(q => q + " Score")]];
    goals.forEach(g => {
      const row = [g.ownerName, g.title, g.thrustArea, g.uom, g.target, g.status];
      QUARTERS.forEach(q => {
        const ci = checkIns.find(c => c.goalId === g.id && c.quarter === q);
        row.push(ci?.achievement ?? "");
      });
      QUARTERS.forEach(q => {
        const ci = checkIns.find(c => c.goalId === g.id && c.quarter === q);
        row.push(ci?.score != null ? ci.score + "%" : "");
      });
      rows.push(row);
    });
    const csv = rows.map(r => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "AtomQuest_Achievement_Report.csv";
    a.click();
    showToast("Report exported! 📥", "#1e3a8a");
    addAudit("Report Exported", "Achievement report downloaded", currentUser.name);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  PAGE: Dashboard
  // ─────────────────────────────────────────────────────────────────────────────
  const DashboardPage = () => {
    const approvedGoals = goals.filter(g => g.status === "Approved");
    const pendingGoals  = goals.filter(g => g.status === "Pending Approval");
    const myApproved    = myGoals.filter(g => g.status === "Approved");
    const completionRate = approvedGoals.length
      ? Math.round((checkIns.filter(c => c.status === "Completed").length / (approvedGoals.length * QUARTERS.length)) * 100)
      : 0;

    const stat = (label, value, color, icon) => (
      <div style={{ background: "#fff", borderRadius: 14, padding: "20px 24px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ fontSize: 24 }}>{icon}</div>
        <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}</div>
        <div style={{ fontSize: 13, color: "#64748b" }}>{label}</div>
      </div>
    );

    return (
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#0f172a", marginBottom: 6 }}>Welcome, {currentUser.name} 👋</h1>
        <p style={{ color: "#64748b", marginBottom: 24, fontSize: 14 }}>
          {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: 16, marginBottom: 28 }}>
          {currentUser.role === "employee" && <>
            {stat("My Goals", myGoals.length, "#2563eb", "🎯")}
            {stat("Approved", myApproved.length, "#16a34a", "✅")}
            {stat("Pending", myGoals.filter(g => g.status === "Pending Approval").length, "#d97706", "⏳")}
            {stat("Check-ins Done", checkIns.filter(c => myGoals.some(g => g.id === c.goalId)).length, "#7c3aed", "📝")}
          </>}
          {currentUser.role === "manager" && <>
            {stat("Team Members", users.filter(u => u.managerId === currentUser.id).length, "#2563eb", "👥")}
            {stat("Pending Approval", teamGoals.filter(g => g.status === "Pending Approval").length, "#d97706", "⏳")}
            {stat("Team Goals", teamGoals.length, "#16a34a", "🎯")}
            {stat("Check-ins", checkIns.filter(c => teamGoals.some(g => g.id === c.goalId)).length, "#7c3aed", "📝")}
          </>}
          {currentUser.role === "admin" && <>
            {stat("Total Employees", allEmployees.length, "#2563eb", "👤")}
            {stat("Total Goals", goals.length, "#16a34a", "🎯")}
            {stat("Pending Approval", pendingGoals.length, "#d97706", "⏳")}
            {stat("Org Completion", completionRate + "%", "#7c3aed", "📊")}
          </>}
        </div>

        {/* Check-in Schedule */}
        <Card>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "#0f172a" }}>📅 Check-in Schedule</h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
            {[
              { period: "Goal Setting", opens: "1st May", action: "Create & Submit Goals", active: true },
              { period: "Q1 Check-in", opens: "July", action: "Progress Update", active: false },
              { period: "Q2 Check-in", opens: "October", action: "Progress Update", active: false },
              { period: "Q3 Check-in", opens: "January", action: "Progress Update", active: false },
              { period: "Q4 / Annual", opens: "March–April", action: "Final Achievement", active: false },
            ].map(s => (
              <div key={s.period} style={{
                border: s.active ? "2px solid #2563eb" : "1.5px solid #e2e8f0",
                borderRadius: 10, padding: 14, background: s.active ? "#eff6ff" : "#f8fafc"
              }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: s.active ? "#2563eb" : "#0f172a" }}>{s.period}</div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>Opens: {s.opens}</div>
                <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>{s.action}</div>
                {s.active && <Badge label="Active Now" color="blue" />}
              </div>
            ))}
          </div>
        </Card>

        {/* Recent Activity */}
        {auditLog.length > 0 && (
          <Card>
            <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 700 }}>🕐 Recent Activity</h3>
            {auditLog.slice(0, 5).map(l => (
              <div key={l.id} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid #f1f5f9", fontSize: 13 }}>
                <span><strong>{l.action}</strong> — {l.detail}</span>
                <span style={{ color: "#94a3b8", fontSize: 11 }}>{l.time}</span>
              </div>
            ))}
          </Card>
        )}
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  PAGE: My Goals (Employee)
  // ─────────────────────────────────────────────────────────────────────────────
  const MyGoalsPage = () => {
    const drafts   = myGoals.filter(g => g.status === "Draft" || g.status === "Returned");
    const pending  = myGoals.filter(g => g.status === "Pending Approval");
    const approved = myGoals.filter(g => g.status === "Approved");

    const resubmit = (goal) => {
      setGoals(gs => gs.map(g => g.id === goal.id ? { ...g, status: "Pending Approval" } : g));
      const mgr = users.find(u => u.id === currentUser.managerId);
      if (mgr) notify(mgr.id, `${currentUser.name} re-submitted goal "${goal.title}" for approval.`);
      showToast("Goal re-submitted for approval!", "#2563eb");
      addAudit("Goal Re-submitted", `"${goal.title}" by ${currentUser.name}`, currentUser.name);
    };

    const GoalCard = ({ g }) => {
      const totalW = myGoals.filter(x => x.status === g.status || x.status === "Approved").reduce((s, r) => s + Number(r.weightage || 0), 0);
      return (
        <div style={{ border: "1.5px solid #e2e8f0", borderRadius: 12, padding: 16, marginBottom: 10, background: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a", display: "flex", alignItems: "center", gap: 8 }}>
                {g.title}
                {g.isShared && <Badge label="Shared" color="purple" />}
                {g.locked && <span title="Locked" style={{ fontSize: 14 }}>🔒</span>}
              </div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>{g.thrustArea} · {g.uom} · Target: {g.target} · Weight: {g.weightage}%</div>
              {g.description && <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3 }}>{g.description}</div>}
            </div>
            {statusBadge(g.status)}
          </div>
          {g.managerComment && (
            <div style={{ marginTop: 10, background: "#fef9c3", padding: "8px 12px", borderRadius: 6, fontSize: 12, color: "#713f12" }}>
              Manager: "{g.managerComment}"
            </div>
          )}
          {g.status === "Returned" && (
            <Btn onClick={() => resubmit(g)} variant="primary" style={{ marginTop: 10 }}>📤 Re-submit</Btn>
          )}
        </div>
      );
    };

    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0f172a" }}>🎯 My Goals</h2>
          <Btn onClick={() => setShowGoalForm(true)} variant="primary"><Icon name="plus" /> New Goal Sheet</Btn>
        </div>

        {myGoals.length === 0 && (
          <Card style={{ textAlign: "center", padding: 48, color: "#94a3b8" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🎯</div>
            <p>No goals yet. Create your first goal sheet!</p>
          </Card>
        )}

        {drafts.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#d97706", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>⚠️ Drafts / Returned</h3>
            {drafts.map(g => <GoalCard key={g.id} g={g} />)}
          </div>
        )}
        {pending.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#2563eb", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>⏳ Pending Approval</h3>
            {pending.map(g => <GoalCard key={g.id} g={g} />)}
          </div>
        )}
        {approved.length > 0 && (
          <div>
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#16a34a", marginBottom: 10, textTransform: "uppercase", letterSpacing: 0.5 }}>✅ Approved & Locked</h3>
            {approved.map(g => <GoalCard key={g.id} g={g} />)}
          </div>
        )}

        <Modal open={showGoalForm} onClose={() => setShowGoalForm(false)} title="Create New Goal Sheet" width={720}>
          <GoalForm onClose={() => setShowGoalForm(false)} />
        </Modal>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  PAGE: Team Goals (Manager)
  // ─────────────────────────────────────────────────────────────────────────────
  const TeamGoalsPage = () => {
    const myTeam = users.filter(u => u.managerId === currentUser.id);

    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0f172a" }}>👥 Team Goals</h2>
          <Btn onClick={() => setShowSharedGoalForm(true)} variant="outline">🔗 Push Shared Goal</Btn>
        </div>
        {myTeam.map(emp => {
          const empGoals = goals.filter(g => g.ownerId === emp.id);
          return (
            <Card key={emp.id}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a" }}>👤 {emp.name}</div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>{emp.dept} · {empGoals.length} goals</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {empGoals.some(g => g.status === "Pending Approval") && <Badge label="Needs Review" color="yellow" />}
                  {empGoals.every(g => g.status === "Approved") && empGoals.length > 0 && <Badge label="All Approved" color="green" />}
                </div>
              </div>
              {empGoals.length === 0 && <p style={{ color: "#94a3b8", fontSize: 13 }}>No goals submitted yet.</p>}
              {empGoals.map(g => <ApprovalPanel key={g.id} goal={g} />)}
            </Card>
          );
        })}

        <Modal open={showSharedGoalForm} onClose={() => setShowSharedGoalForm(false)} title="Push Shared Goal to Team" width={560}>
          <SharedGoalForm onClose={() => setShowSharedGoalForm(false)} />
        </Modal>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  PAGE: All Goals (Admin)
  // ─────────────────────────────────────────────────────────────────────────────
  const AllGoalsPage = () => {
    const [filter, setFilter] = useState("All");

    const unlock = (goal) => {
      setGoals(gs => gs.map(g => g.id === goal.id ? { ...g, locked: false, status: "Draft" } : g));
      notify(goal.ownerId, `Admin unlocked your goal "${goal.title}" for editing.`);
      addAudit("Goal Unlocked", `"${goal.title}" unlocked by Admin`, currentUser.name);
      showToast("Goal unlocked for editing.", "#d97706");
    };

    const filtered = filter === "All" ? goals : goals.filter(g => g.status === filter);

    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0f172a" }}>🗂️ All Goals</h2>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {["All", "Draft", "Pending Approval", "Approved", "Returned"].map(f => (
              <button key={f} onClick={() => setFilter(f)} style={{
                background: filter === f ? "#0f172a" : "#f1f5f9", color: filter === f ? "#fff" : "#475569",
                border: "none", borderRadius: 6, padding: "6px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer"
              }}>{f}</button>
            ))}
            <Btn onClick={() => setShowSharedGoalForm(true)} variant="outline">🔗 Push Shared Goal</Btn>
          </div>
        </div>
        {filtered.length === 0 && <Card style={{ textAlign: "center", color: "#94a3b8", padding: 32 }}>No goals found.</Card>}
        {filtered.map(g => (
          <div key={g.id} style={{ border: "1.5px solid #e2e8f0", borderRadius: 12, padding: 16, marginBottom: 10, background: "#fff", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a", display: "flex", alignItems: "center", gap: 8 }}>
                {g.title} {g.isShared && <Badge label="Shared" color="purple" />}
              </div>
              <div style={{ fontSize: 12, color: "#64748b", marginTop: 3 }}>
                {g.ownerName} · {g.thrustArea} · {g.uom} · Target: {g.target} · Weight: {g.weightage}%
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {statusBadge(g.status)}
              {g.locked && <Btn onClick={() => unlock(g)} variant="warning" style={{ padding: "5px 10px", fontSize: 11 }}>🔓 Unlock</Btn>}
            </div>
          </div>
        ))}

        <Modal open={showSharedGoalForm} onClose={() => setShowSharedGoalForm(false)} title="Push Shared Goal" width={560}>
          <SharedGoalForm onClose={() => setShowSharedGoalForm(false)} />
        </Modal>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  PAGE: Check-ins
  // ─────────────────────────────────────────────────────────────────────────────
  const CheckInsPage = () => {
    const isManager = currentUser.role === "manager";
    const [mgrComment, setMgrComment] = useState({});
    const [savedComments, setSavedComments] = useState({});

    const relevantGoals = isManager
      ? goals.filter(g => users.find(u => u.id === g.ownerId)?.managerId === currentUser.id && g.status === "Approved")
      : myGoals.filter(g => g.status === "Approved");

    const saveManagerComment = (goalId, quarter) => {
      const key = `${goalId}-${quarter}`;
      const comment = mgrComment[key];
      if (!comment) return;
      setSavedComments(s => ({ ...s, [key]: { comment, by: currentUser.name, time: new Date().toLocaleString() } }));
      addAudit("Manager Check-in Comment", `${quarter} feedback saved`, currentUser.name);
      showToast("Check-in comment saved!");
    };

    return (
      <div>
        <h2 style={{ margin: "0 0 24px", fontSize: 20, fontWeight: 800, color: "#0f172a" }}>📝 Quarterly Check-ins</h2>
        {relevantGoals.length === 0 && (
          <Card style={{ textAlign: "center", color: "#94a3b8", padding: 48 }}>
            <div style={{ fontSize: 40, marginBottom: 10 }}>📝</div>
            <p>No approved goals to check in on yet.</p>
          </Card>
        )}
        {relevantGoals.map(g => (
          <Card key={g.id}>
            <div style={{ marginBottom: 12, display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: "#0f172a" }}>{g.title}</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>{g.ownerName} · {g.thrustArea} · {g.uom} · Target: {g.target}</div>
              </div>
              {statusBadge(g.status)}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
              {QUARTERS.map(q => {
                const ci = checkIns.find(c => c.goalId === g.id && c.quarter === q);
                const key = `${g.id}-${q}`;
                return (
                  <div key={q} style={{ border: "1.5px solid #e2e8f0", borderRadius: 10, padding: 12, background: ci ? "#f0fdf4" : "#f8fafc" }}>
                    <div style={{ fontWeight: 700, fontSize: 12, color: "#0f172a", marginBottom: 8 }}>{q}</div>
                    {ci ? (
                      <>
                        <div style={{ fontSize: 12, color: "#475569" }}>Achievement: <strong>{ci.achievement}</strong></div>
                        <div style={{ fontSize: 12, color: "#475569" }}>Status: {statusBadge(ci.status)}</div>
                        {ci.score != null && (
                          <div style={{ marginTop: 8 }}>
                            <ProgressBar pct={ci.score} />
                            <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>Score: {ci.score}%</div>
                          </div>
                        )}
                        {isManager && (
                          <div style={{ marginTop: 10 }}>
                            {savedComments[key] ? (
                              <div style={{ fontSize: 11, background: "#eff6ff", padding: "6px 8px", borderRadius: 6, color: "#1e3a8a" }}>
                                💬 {savedComments[key].comment}
                              </div>
                            ) : (
                              <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                                <input
                                  style={{ flex: 1, padding: "5px 8px", borderRadius: 6, border: "1px solid #e2e8f0", fontSize: 11, fontFamily: "inherit" }}
                                  placeholder="Add comment…"
                                  value={mgrComment[key] || ""}
                                  onChange={e => setMgrComment(m => ({ ...m, [key]: e.target.value }))}
                                />
                                <button onClick={() => saveManagerComment(g.id, q)} style={{
                                  background: "#2563eb", color: "#fff", border: "none", borderRadius: 6, padding: "5px 8px", fontSize: 11, cursor: "pointer"
                                }}>Save</button>
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    ) : (
                      !isManager
                        ? <Btn onClick={() => setCheckInModal({ goal: g, quarter: q })} variant="ghost" style={{ fontSize: 11, padding: "5px 10px" }}>📝 Log Update</Btn>
                        : <span style={{ fontSize: 11, color: "#94a3b8" }}>Not submitted</span>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>
        ))}

        <Modal open={!!checkInModal} onClose={() => setCheckInModal(null)} title={`${checkInModal?.quarter} — Check-in`} width={480}>
          {checkInModal && <CheckInModal goal={checkInModal.goal} quarter={checkInModal.quarter} onClose={() => setCheckInModal(null)} />}
        </Modal>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  PAGE: Reports
  // ─────────────────────────────────────────────────────────────────────────────
  const ReportsPage = () => {
    const relevant = currentUser.role === "manager"
      ? goals.filter(g => users.find(u => u.id === g.ownerId)?.managerId === currentUser.id)
      : goals;

    const completionByEmp = allEmployees.map(emp => {
      const empGoals = relevant.filter(g => g.ownerId === emp.id && g.status === "Approved");
      const empCheckins = checkIns.filter(c => empGoals.some(g => g.id === c.goalId));
      const total = empGoals.length * QUARTERS.length;
      const done  = empCheckins.length;
      return { ...emp, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
    }).filter(e => relevant.some(g => g.ownerId === e.id));

    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0f172a" }}>📊 Reports</h2>
          <Btn onClick={exportCSV} variant="primary">📥 Export CSV</Btn>
        </div>

        {/* Completion Dashboard */}
        <Card>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>✅ Check-in Completion Dashboard</h3>
          {completionByEmp.length === 0 && <p style={{ color: "#94a3b8", fontSize: 13 }}>No data yet.</p>}
          {completionByEmp.map(e => (
            <div key={e.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <div style={{ minWidth: 140, fontSize: 13, fontWeight: 600, color: "#0f172a" }}>{e.name}</div>
              <div style={{ flex: 1 }}><ProgressBar pct={e.pct} /></div>
              <div style={{ minWidth: 60, textAlign: "right", fontSize: 12, color: "#64748b" }}>{e.done}/{e.total} ({e.pct}%)</div>
            </div>
          ))}
        </Card>

        {/* Achievement Table */}
        <Card>
          <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700 }}>📋 Achievement Report</h3>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ background: "#f8fafc" }}>
                  <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 700, color: "#475569", borderBottom: "1.5px solid #e2e8f0" }}>Employee</th>
                  <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 700, color: "#475569", borderBottom: "1.5px solid #e2e8f0" }}>Goal</th>
                  <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 700, color: "#475569", borderBottom: "1.5px solid #e2e8f0" }}>Target</th>
                  {QUARTERS.map(q => (
                    <th key={q} style={{ textAlign: "center", padding: "8px 12px", fontWeight: 700, color: "#475569", borderBottom: "1.5px solid #e2e8f0" }}>{q.split(" ")[0]}</th>
                  ))}
                  <th style={{ textAlign: "left", padding: "8px 12px", fontWeight: 700, color: "#475569", borderBottom: "1.5px solid #e2e8f0" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {relevant.filter(g => g.status === "Approved").map(g => (
                  <tr key={g.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "8px 12px", color: "#0f172a", fontWeight: 600 }}>{g.ownerName}</td>
                    <td style={{ padding: "8px 12px", color: "#475569" }}>{g.title}</td>
                    <td style={{ padding: "8px 12px", color: "#475569" }}>{g.target}</td>
                    {QUARTERS.map(q => {
                      const ci = checkIns.find(c => c.goalId === g.id && c.quarter === q);
                      return (
                        <td key={q} style={{ padding: "8px 12px", textAlign: "center", color: ci ? "#16a34a" : "#94a3b8" }}>
                          {ci ? `${ci.achievement} (${ci.score ?? "—"}%)` : "—"}
                        </td>
                      );
                    })}
                    <td style={{ padding: "8px 12px" }}>{statusBadge(g.status)}</td>
                  </tr>
                ))}
                {relevant.filter(g => g.status === "Approved").length === 0 && (
                  <tr><td colSpan={4 + QUARTERS.length} style={{ textAlign: "center", padding: 24, color: "#94a3b8" }}>No approved goals yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  PAGE: Users (Admin)
  // ─────────────────────────────────────────────────────────────────────────────
  const UsersPage = () => (
    <div>
      <h2 style={{ margin: "0 0 24px", fontSize: 20, fontWeight: 800, color: "#0f172a" }}>👤 Users & Org Hierarchy</h2>
      {["admin", "manager", "employee"].map(role => (
        <Card key={role}>
          <h3 style={{ margin: "0 0 12px", fontSize: 14, fontWeight: 700, textTransform: "capitalize", color: role === "admin" ? "#7c3aed" : role === "manager" ? "#1e3a8a" : "#2563eb" }}>
            {role === "admin" ? "⚙️" : role === "manager" ? "👥" : "👤"} {role}s
          </h3>
          {users.filter(u => u.role === role).map(u => (
            <div key={u.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f1f5f9", fontSize: 13 }}>
              <div>
                <span style={{ fontWeight: 600, color: "#0f172a" }}>{u.name}</span>
                <span style={{ color: "#64748b", marginLeft: 12 }}>{u.email}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ color: "#94a3b8", fontSize: 12 }}>{u.dept}</span>
                {u.managerId && <span style={{ color: "#94a3b8", fontSize: 12 }}>Reports to: {users.find(x => x.id === u.managerId)?.name}</span>}
              </div>
            </div>
          ))}
        </Card>
      ))}
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────────
  //  PAGE: Audit Trail (Admin)
  // ─────────────────────────────────────────────────────────────────────────────
  const AuditPage = () => (
    <div>
      <h2 style={{ margin: "0 0 24px", fontSize: 20, fontWeight: 800, color: "#0f172a" }}>🛡️ Audit Trail</h2>
      <Card>
        {auditLog.length === 0 && <p style={{ color: "#94a3b8", textAlign: "center", padding: 24 }}>No audit events yet.</p>}
        {auditLog.map(l => (
          <div key={l.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: "10px 0", borderBottom: "1px solid #f1f5f9", gap: 12, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 13, color: "#0f172a" }}>{l.action}</div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>{l.detail}</div>
              <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>by {l.by}</div>
            </div>
            <span style={{ fontSize: 11, color: "#94a3b8", whiteSpace: "nowrap" }}>{l.time}</span>
          </div>
        ))}
      </Card>
    </div>
  );

  // ─────────────────────────────────────────────────────────────────────────────
  //  PAGE: Notifications
  // ─────────────────────────────────────────────────────────────────────────────
  const NotificationsPage = () => {
    const mine = notifications.filter(n => n.userId === currentUser.id);
    return (
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#0f172a" }}>🔔 Notifications</h2>
          {mine.some(n => !n.read) && (
            <Btn onClick={() => setNotifications(n => n.map(x => x.userId === currentUser.id ? { ...x, read: true } : x))} variant="ghost">Mark all read</Btn>
          )}
        </div>
        <Card>
          {mine.length === 0 && <p style={{ color: "#94a3b8", textAlign: "center", padding: 24 }}>No notifications.</p>}
          {mine.map(n => (
            <div key={n.id} style={{
              display: "flex", justifyContent: "space-between", alignItems: "flex-start",
              padding: "12px 0", borderBottom: "1px solid #f1f5f9", gap: 12,
              background: n.read ? "transparent" : "transparent"
            }}>
              <div style={{ display: "flex", gap: 10 }}>
                <span style={{ fontSize: 18 }}>{n.read ? "🔕" : "🔔"}</span>
                <div>
                  <div style={{ fontSize: 13, color: "#0f172a", fontWeight: n.read ? 400 : 600 }}>{n.msg}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 2 }}>{n.time}</div>
                </div>
              </div>
              {!n.read && <Badge label="New" color="blue" />}
            </div>
          ))}
        </Card>
      </div>
    );
  };

  // ─────────────────────────────────────────────────────────────────────────────
  //  RENDER
  // ─────────────────────────────────────────────────────────────────────────────
  const pages = {
    "dashboard":    <DashboardPage />,
    "my-goals":     <MyGoalsPage />,
    "team-goals":   <TeamGoalsPage />,
    "all-goals":    <AllGoalsPage />,
    "check-ins":    <CheckInsPage />,
    "reports":      <ReportsPage />,
    "users":        <UsersPage />,
    "audit":        <AuditPage />,
    "notifications":<NotificationsPage />,
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#f1f5f9" }}>
      <Sidebar />
      <div style={{ flex: 1, padding: "32px 36px", overflowY: "auto", maxWidth: "calc(100vw - 220px)" }}>
        {pages[activeTab] || <DashboardPage />}
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 28, right: 28, background: toast.color,
          color: "#fff", borderRadius: 12, padding: "14px 20px", fontSize: 14, fontWeight: 600,
          boxShadow: "0 8px 24px rgba(0,0,0,0.2)", zIndex: 2000, animation: "fadeIn 0.2s ease"
        }}>{toast.msg}</div>
      )}
    </div>
  );
}
