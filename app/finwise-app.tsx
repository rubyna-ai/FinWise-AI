"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import {
  companies,
  formatNpr,
  getFinanceSummary,
  historicalCashflow,
  initialGoals,
  initialIncome,
  initialRecords,
  type Company,
  type FinanceRecord,
  type RecordKind,
  type SavingsGoal,
  type SectionId,
} from "./finwise-data";
import { Icon } from "./finwise-icons";

const navigation: { id: SectionId; label: string; icon: "grid" | "wallet" | "chart" | "shield" | "sparkles" }[] = [
  { id: "dashboard", label: "Dashboard", icon: "grid" },
  { id: "finances", label: "My finances", icon: "wallet" },
  { id: "nepse", label: "NEPSE analysis", icon: "chart" },
  { id: "risk", label: "Risk assessment", icon: "shield" },
  { id: "chat", label: "AI financial guide", icon: "sparkles" },
];

const pageTitles: Record<SectionId, { title: string; eyebrow: string }> = {
  dashboard: { title: "Your financial overview", eyebrow: "DASHBOARD" },
  finances: { title: "My finances", eyebrow: "PERSONAL FINANCE" },
  nepse: { title: "NEPSE analysis", eyebrow: "MARKET EXPLORER" },
  risk: { title: "Understand your risk", eyebrow: "PORTFOLIO HEALTH" },
  chat: { title: "Your financial guide", eyebrow: "FINWISE AI" },
};

function Sidebar({
  active,
  onNavigate,
  mobileOpen,
  onClose,
}: {
  active: SectionId;
  onNavigate: (section: SectionId) => void;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {mobileOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={onClose} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><span>F</span><i /></div>
          <div className="brand-copy"><strong>FinWise<span>AI</span></strong><small>FINANCIAL CLARITY</small></div>
          <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={onClose}><Icon name="close" /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${active === item.id ? "nav-item-active" : ""}`}
              onClick={() => { onNavigate(item.id); onClose(); }}
              aria-current={active === item.id ? "page" : undefined}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.id === "chat" && <span className="nav-new">NEW</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <div className="note-icon"><Icon name="shield" size={17} /></div>
            <strong>Your data stays yours</strong>
            <p>Your finances are saved only in this browser session.</p>
          </div>
          <div className="profile-row">
            <div className="avatar">AS</div>
            <div className="profile-copy"><strong>Anish Shrestha</strong><span>Personal account</span></div>
            <button className="icon-button profile-more" aria-label="Account options"><span>···</span></button>
          </div>
        </div>
      </aside>
    </>
  );
}

function PageHeader({
  active,
  onMenu,
  onExport,
}: {
  active: SectionId;
  onMenu: () => void;
  onExport: () => void;
}) {
  const page = pageTitles[active];
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={onMenu}><Icon name="menu" /></button>
      <div className="topbar-heading">
        <span className="eyebrow">{page.eyebrow}</span>
        <h1>{page.title}</h1>
      </div>
      <div className="topbar-actions">
        <span className="account-demo-tag">SAMPLE PROFILE</span>
        <span className="today-label"><Icon name="clock" size={15} /> Tuesday, Dec 8</span>
        {active !== "chat" && <button className="button button-secondary export-button" onClick={onExport}><Icon name="download" size={16} /> Export</button>}
        <div className="top-avatar" title="Anish Shrestha">AS</div>
      </div>
    </header>
  );
}

function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="section-title-row">
      <div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
      {action}
    </div>
  );
}

function MetricCard({
  label,
  value,
  detail,
  icon,
  tone = "blue",
  change,
}: {
  label: string;
  value: string;
  detail: string;
  icon: "wallet" | "arrowDownRight" | "circle" | "chart";
  tone?: "blue" | "rose" | "green" | "violet";
  change?: string;
}) {
  return (
    <article className="metric-card">
      <div className="metric-top"><span>{label}</span><div className={`metric-icon icon-${tone}`}><Icon name={icon} size={18} /></div></div>
      <strong className="metric-value">{value}</strong>
      <div className="metric-detail"><span>{change && <em>{change}</em>}{detail}</span><span className="metric-period">This month</span></div>
    </article>
  );
}

function CashflowChart() {
  const chartWidth = 620;
  const chartHeight = 206;
  const max = 150;
  const xFor = (index: number) => 52 + index * 105;
  const yFor = (value: number) => 172 - (value / max) * 142;
  const line = (key: "income" | "expense") =>
    historicalCashflow.map((item, i) => `${i === 0 ? "M" : "L"} ${xFor(i)} ${yFor(item[key])}`).join(" ");
  return (
    <div className="cashflow-chart">
      <div className="chart-legend"><span><i className="legend-dot legend-income" />Income</span><span><i className="legend-dot legend-expense" />Expenses</span><span className="chart-unit">NPR in thousands</span></div>
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} role="img" aria-label="Monthly income and expenses from July to December">
        {[0, 1, 2, 3].map((row) => {
          const y = 30 + row * 47;
          return <g key={row}><line x1="43" x2="600" y1={y} y2={y} stroke="#edf0f5" strokeDasharray="3 5" /><text x="0" y={y + 4} className="axis-label">{150 - row * 50}k</text></g>;
        })}
        <path d={`${line("income")} L ${xFor(5)} 178 L ${xFor(0)} 178 Z`} fill="url(#cashFill)" opacity=".85" />
        <defs><linearGradient id="cashFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9cb6fa" stopOpacity=".3" /><stop offset="100%" stopColor="#9cb6fa" stopOpacity="0" /></linearGradient></defs>
        <path d={line("income")} fill="none" stroke="#5177d7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d={line("expense")} fill="none" stroke="#a6b1c1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {historicalCashflow.map((item, i) => <g key={item.month}><circle cx={xFor(i)} cy={yFor(item.income)} r="4" fill="#fff" stroke="#5177d7" strokeWidth="2.5" /><circle cx={xFor(i)} cy={yFor(item.expense)} r="3.5" fill="#fff" stroke="#a6b1c1" strokeWidth="2" /><text x={xFor(i)} y="198" textAnchor="middle" className="axis-label">{item.month}</text></g>)}
      </svg>
    </div>
  );
}

function MiniLine({ values, color = "#5478d4" }: { values: number[]; color?: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const points = values.map((value, i) => `${(i / (values.length - 1)) * 100},${33 - ((value - min) / Math.max(max - min, 1)) * 28}`).join(" ");
  return <svg className="mini-line" viewBox="0 0 100 38" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function AllocationDonut({ records }: { records: FinanceRecord[] }) {
  const equities = records.filter((r) => r.kind === "investment" && r.category === "Equity").reduce((sum, r) => sum + r.amount, 0);
  const funds = records.filter((r) => r.kind === "investment" && r.category === "Mutual fund").reduce((sum, r) => sum + r.amount, 0);
  const fixed = records.filter((r) => r.kind === "investment" && r.category === "Fixed deposit").reduce((sum, r) => sum + r.amount, 0);
  const other = records.filter((r) => r.kind === "investment" && !["Equity", "Mutual fund", "Fixed deposit"].includes(r.category)).reduce((sum, r) => sum + r.amount, 0);
  const total = equities + funds + fixed + other;
  const percentage = (amount: number) => total > 0 ? Math.round((amount / total) * 100) : 0;
  const e = percentage(equities);
  const f = percentage(funds);
  const d = percentage(fixed);
  const split = total ? `conic-gradient(#5177d7 0 ${e}%, #77b5ae ${e}% ${e + f}%, #efbf79 ${e + f}% ${e + f + d}%, #c3cbe0 ${e + f + d}% 100%)` : "conic-gradient(#e8edf5 0 100%)";
  return (
    <div className="allocation-content">
      <div className="donut-wrap"><div className="donut-chart" style={{ background: split }}><div><strong>{formatNpr(total, true)}</strong><span>invested</span></div></div></div>
      <div className="allocation-legend">
        {[["Equity", equities, "alloc-blue"], ["Mutual funds", funds, "alloc-teal"], ["Fixed deposits", fixed, "alloc-gold"], ["Other", other, "alloc-lilac"]].map(([label, amount, tone]) => (
          <div className="allocation-row" key={String(label)}><span><i className={`legend-dot ${tone}`} />{label}</span><strong>{percentage(Number(amount))}%</strong></div>
        ))}
      </div>
    </div>
  );
}

function Dashboard({
  income,
  records,
  goals,
  onNavigate,
}: {
  income: number;
  records: FinanceRecord[];
  goals: SavingsGoal[];
  onNavigate: (section: SectionId) => void;
}) {
  const summary = getFinanceSummary(income, records);
  const rate = Math.min(summary.savingsRate, 100);
  const goal = goals[0];
  return (
    <>
      <section className="welcome-banner">
        <div className="welcome-copy"><span className="welcome-kicker">TUESDAY, DECEMBER 8, 2026</span><h2>Good morning, Anish <span>✳</span></h2><p>Small steps today make a more confident tomorrow.</p></div>
        <div className="welcome-decoration"><div className="welcome-orbit orbit-one" /><div className="welcome-orbit orbit-two" /><div className="welcome-sun">रू</div><div className="welcome-leaf leaf-one" /><div className="welcome-leaf leaf-two" /></div>
      </section>

      <section className="metric-grid" aria-label="Monthly financial summary">
        <MetricCard label="Monthly income" value={formatNpr(income)} detail="Income for this month" change="↑ 4.2% " icon="wallet" tone="blue" />
        <MetricCard label="Monthly expenses" value={formatNpr(summary.expenses)} detail="Across your categories" icon="arrowDownRight" tone="rose" />
        <MetricCard label="Total savings" value={formatNpr(summary.savings)} detail="After expenses & investing" icon="circle" tone="green" />
        <MetricCard label="Total investments" value={formatNpr(summary.investments)} detail="Across 3 asset types" icon="chart" tone="violet" />
      </section>

      <section className="dashboard-grid">
        <article className="panel cashflow-panel">
          <SectionTitle title="Income & expenses" subtitle="Your monthly cash flow, at a glance." action={<button className="text-link" onClick={() => onNavigate("finances")}>View finances <Icon name="arrowRight" size={15} /></button>} />
          <CashflowChart />
        </article>
        <article className="panel savings-panel">
          <SectionTitle title="Savings rate" subtitle="A little progress adds up." />
          <div className="savings-content">
            <div className="savings-ring" style={{ background: `conic-gradient(#5a7bdb ${rate * 3.6}deg, #e9eef7 0deg)` }}><div><strong>{summary.savingsRate}%</strong><span>of income</span></div></div>
            <div className="savings-copy"><span>Monthly target</span><strong>20%</strong><div className="savings-track"><i style={{ width: `${Math.min(rate / 20 * 100, 100)}%` }} /></div><p>{rate >= 20 ? "You’re meeting your savings target." : `${20 - rate}% more to reach your 20% target.`}</p></div>
          </div>
          <div className="savings-foot"><span>This month you set aside</span><strong>{formatNpr(summary.savings)}</strong></div>
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid-lower">
        <article className="panel allocation-panel">
          <SectionTitle title="Investment allocation" subtitle="A snapshot of your portfolio." action={<button className="text-link" onClick={() => onNavigate("risk")}>Review risk <Icon name="arrowRight" size={15} /></button>} />
          <AllocationDonut records={records} />
          <div className="panel-footnote"><Icon name="help" size={14} /> Diversification can help spread risk, but doesn’t remove it.</div>
        </article>
        <article className="panel health-panel">
          <SectionTitle title="Financial health" subtitle="Your money habits are taking shape." />
          <div className="health-score-row"><div className="health-score">78<span>/100</span></div><span className="health-badge"><i /> On track</span></div>
          <div className="health-progress"><i style={{ width: "78%" }} /></div>
          <div className="health-checks">
            <div><span className="check-circle"><Icon name="check" size={13} /></span><span><strong>Consistent saving</strong><small>You’re building a healthy habit</small></span><b>Good</b></div>
            <div><span className="check-circle"><Icon name="check" size={13} /></span><span><strong>Spending balance</strong><small>Expenses within your income</small></span><b>Good</b></div>
            <div><span className="check-circle check-muted"><Icon name="clock" size={13} /></span><span><strong>Emergency fund</strong><small>{goal ? `${Math.round((goal.saved / goal.target) * 100)}% of goal reached` : "Add a savings goal"}</small></span><b>Building</b></div>
          </div>
          <button className="health-link" onClick={() => onNavigate("finances")}>See your full picture <Icon name="arrowRight" size={15} /></button>
        </article>
      </section>

      <section className="dashboard-grid dashboard-grid-bottom">
        <article className="panel market-panel">
          <SectionTitle title="NEPSE market overview" subtitle="A quick look at selected companies." action={<button className="text-link" onClick={() => onNavigate("nepse")}>Explore NEPSE <Icon name="arrowRight" size={15} /></button>} />
          <div className="demo-market-label"><span className="demo-dot" /> DEMO DATA · NOT LIVE MARKET INFORMATION</div>
          <div className="market-table">
            <div className="market-table-head"><span>Company</span><span>Price</span><span>Change</span><span>Trend</span></div>
            {companies.slice(0, 3).map((company) => <div className="market-row" key={company.symbol}><span className="company-mini"><b>{company.symbol.slice(0, 1)}</b><strong>{company.symbol}<small>{company.sector}</small></strong></span><strong>रू {company.price.toLocaleString("en-IN")}</strong><span className={`change ${company.change > 0 ? "change-up" : "change-down"}`}>{company.change > 0 ? "+" : ""}{company.change}%</span><MiniLine values={company.history} color={company.change > 0 ? "#70aa9a" : "#d27b82"} /></div>)}
          </div>
        </article>
        <article className="insight-card">
          <div className="insight-top"><span className="insight-spark"><Icon name="sparkles" size={17} /></span><span>FINWISE INSIGHT</span><span className="demo-chip">DEMO</span></div>
          <h3>You’re giving your goals room to grow.</h3>
          <p>Your current savings rate is <strong>{summary.savingsRate}%</strong>. You’ve set aside {formatNpr(summary.savings)} this month. Keeping a steady rhythm can help your emergency fund grow over time.</p>
          <div className="insight-disclaimer"><Icon name="help" size={14} /> Educational insight, not financial advice.</div>
          <button onClick={() => onNavigate("chat")}>Ask your financial guide <Icon name="arrowRight" size={15} /></button>
        </article>
      </section>
    </>
  );
}

function FinancePage({
  income,
  setIncome,
  records,
  setRecords,
  goals,
  setGoals,
}: {
  income: number;
  setIncome: (value: number) => void;
  records: FinanceRecord[];
  setRecords: (records: FinanceRecord[]) => void;
  goals: SavingsGoal[];
  setGoals: (goals: SavingsGoal[]) => void;
}) {
  const [incomeDraft, setIncomeDraft] = useState(String(income));
  const [recordKind, setRecordKind] = useState<RecordKind>("expense");
  const [recordTitle, setRecordTitle] = useState("");
  const [recordCategory, setRecordCategory] = useState("Food & dining");
  const [recordAmount, setRecordAmount] = useState("");
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const summary = getFinanceSummary(income, records);

  function saveIncome(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(incomeDraft);
    if (amount >= 0) setIncome(amount);
  }
  function addRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(recordAmount);
    if (!recordTitle.trim() || amount <= 0) return;
    setRecords([{ id: Date.now(), kind: recordKind, title: recordTitle.trim(), category: recordCategory, amount, date: "Just now" }, ...records]);
    setRecordTitle("");
    setRecordAmount("");
  }
  function addGoal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = Number(goalTarget);
    if (!goalName.trim() || target <= 0) return;
    setGoals([...goals, { id: Date.now(), name: goalName.trim(), target, saved: 0 }]);
    setGoalName("");
    setGoalTarget("");
  }
  return (
    <>
      <div className="page-intro"><p>A simple, private place to keep track of the money coming in and going out.</p><span className="local-tag"><Icon name="shield" size={14} /> Stored locally in this session</span></div>
      <section className="finance-summary-grid">
        <MetricCard label="Monthly income" value={formatNpr(summary.income)} detail="Your take-home income" icon="wallet" tone="blue" />
        <MetricCard label="Expenses" value={formatNpr(summary.expenses)} detail="Recorded this month" icon="arrowDownRight" tone="rose" />
        <MetricCard label="Savings" value={formatNpr(summary.savings)} detail={`${summary.savingsRate}% savings rate`} icon="circle" tone="green" />
        <MetricCard label="Investments" value={formatNpr(summary.investments)} detail="Total recorded this month" icon="chart" tone="violet" />
      </section>
      <section className="finance-workspace">
        <div className="finance-main-column">
          <article className="panel form-panel">
            <SectionTitle title="Add a record" subtitle="Keep your budget current with a quick update." />
            <form className="record-form" onSubmit={addRecord}>
              <div className="segmented-control" role="group" aria-label="Record type">
                <button type="button" className={recordKind === "expense" ? "segment-active segment-expense" : ""} onClick={() => { setRecordKind("expense"); setRecordCategory("Food & dining"); }}>Expense</button>
                <button type="button" className={recordKind === "investment" ? "segment-active segment-investment" : ""} onClick={() => { setRecordKind("investment"); setRecordCategory("Equity"); }}>Investment</button>
              </div>
              <label>Description<input required value={recordTitle} onChange={(e) => setRecordTitle(e.target.value)} placeholder={recordKind === "expense" ? "e.g. Weekly groceries" : "e.g. Nabil Bank"} /></label>
              <div className="form-row">
                <label>Category<select value={recordCategory} onChange={(e) => setRecordCategory(e.target.value)}>{(recordKind === "expense" ? ["Housing", "Food & dining", "Transport", "Utilities", "Health", "Education", "Entertainment", "Other"] : ["Equity", "Mutual fund", "Fixed deposit", "Bonds", "Other"]).map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Amount (NPR)<input required type="number" min="1" step="1" value={recordAmount} onChange={(e) => setRecordAmount(e.target.value)} placeholder="0" /></label>
              </div>
              <button className="button button-primary form-submit"><Icon name="plus" size={17} /> Add {recordKind}</button>
            </form>
          </article>
          <article className="panel transactions-panel">
            <SectionTitle title="Recent activity" subtitle="Your latest recorded transactions." action={<span className="record-count">{records.length} records</span>} />
            <div className="transaction-list">
              {records.length === 0 && <div className="empty-state">No records yet. Add your first expense or investment above.</div>}
              {records.map((record) => <div className="transaction-row" key={record.id}><div className={`transaction-icon ${record.kind === "expense" ? "transaction-expense" : "transaction-investment"}`}><Icon name={record.kind === "expense" ? "arrowDownRight" : "trending"} size={17} /></div><div className="transaction-copy"><strong>{record.title}</strong><span>{record.category} · {record.date}</span></div><strong className={record.kind === "expense" ? "amount-expense" : "amount-investment"}>{record.kind === "expense" ? "−" : "+"}{formatNpr(record.amount)}</strong><button className="icon-button delete-record" aria-label={`Delete ${record.title}`} onClick={() => setRecords(records.filter((item) => item.id !== record.id))}><Icon name="trash" size={15} /></button></div>)}
            </div>
          </article>
        </div>
        <div className="finance-side-column">
          <article className="panel income-panel">
            <SectionTitle title="Monthly income" subtitle="Set your income to track your budget." />
            <form className="income-form" onSubmit={saveIncome}><label>Take-home income (NPR)<div className="currency-input"><span>रू</span><input type="number" min="0" step="100" value={incomeDraft} onChange={(e) => setIncomeDraft(e.target.value)} /></div></label><button className="button button-secondary">Update income</button></form>
            <div className="income-note"><Icon name="help" size={14} /> This is your estimated monthly income after tax.</div>
          </article>
          <article className="panel goals-panel">
            <SectionTitle title="Savings goals" subtitle="Give the things you care about a plan." />
            <div className="goal-list">{goals.map((goal) => <div className="goal-item" key={goal.id}><div className="goal-title"><strong>{goal.name}</strong><span>{Math.min(Math.round(goal.saved / goal.target * 100), 100)}%</span></div><div className="goal-track"><i style={{ width: `${Math.min(goal.saved / goal.target * 100, 100)}%` }} /></div><div className="goal-amounts"><span>{formatNpr(goal.saved)} saved</span><span>of {formatNpr(goal.target)}</span></div></div>)}</div>
            <form className="goal-form" onSubmit={addGoal}><label>New goal<input required value={goalName} onChange={(e) => setGoalName(e.target.value)} placeholder="e.g. New laptop" /></label><label>Target amount (NPR)<input required type="number" min="1" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} placeholder="50000" /></label><button className="button button-secondary"><Icon name="plus" size={15} /> Create goal</button></form>
          </article>
        </div>
      </section>
    </>
  );
}

function CompanyHistory({ company }: { company: Company }) {
  const min = Math.min(...company.history);
  const max = Math.max(...company.history);
  const points = company.history.map((value, i) => `${40 + i * 53},${188 - ((value - min) / (max - min || 1)) * 150}`).join(" ");
  return <svg className="history-chart" viewBox="0 0 620 220" preserveAspectRatio="none" role="img" aria-label={`${company.name} illustrative historical trend`}>
    {[0, 1, 2, 3].map((i) => <g key={i}><line x1="40" y1={35 + i * 48} x2="610" y2={35 + i * 48} stroke="#edf0f5" strokeDasharray="4 5" /><text x="0" y={39 + i * 48} className="axis-label">{(max - i * (max - min) / 3).toFixed(0)}</text></g>)}
    <polyline points={points} fill="none" stroke="#5478d4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <text x="40" y="216" className="axis-label">Jan</text><text x="172" y="216" className="axis-label">Mar</text><text x="304" y="216" className="axis-label">May</text><text x="436" y="216" className="axis-label">Jul</text><text x="570" y="216" className="axis-label">Dec</text>
  </svg>;
}

function NepsePage() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>(["NABIL", "NICA"]);
  const [activeCompany, setActiveCompany] = useState(companies[0]);
  const filtered = companies.filter((company) => `${company.name} ${company.symbol} ${company.sector}`.toLowerCase().includes(query.toLowerCase()));
  const selectedCompanies = companies.filter((company) => selected.includes(company.symbol));
  function toggleCompare(company: Company) {
    setSelected((current) => current.includes(company.symbol) ? current.filter((symbol) => symbol !== company.symbol) : current.length < 3 ? [...current, company.symbol] : [...current.slice(1), company.symbol]);
  }
  return (
    <>
      <div className="demo-notice"><div className="demo-notice-icon"><Icon name="help" size={17} /></div><div><strong>Educational demo data only</strong><p>Company information, prices and historical trends below are illustrative examples — not live NEPSE data. Verify figures from official sources before making financial decisions.</p></div><span className="demo-chip">SAMPLE DATA</span></div>
      <div className="market-overview-grid">
        <article className="panel market-stat"><span>NEPSE index <i className="demo-inline">DEMO</i></span><strong>2,684.73</strong><small className="change-up">+18.24 <em>(+0.68%)</em> illustrative</small></article>
        <article className="panel market-stat"><span>Turnover <i className="demo-inline">DEMO</i></span><strong>रू 4.82B</strong><small>Sample daily turnover value</small></article>
        <article className="panel market-stat"><span>Companies tracked</span><strong>{companies.length}</strong><small>Illustrative company profiles</small></article>
        <article className="panel market-stat"><span>Market status</span><strong className="market-status"><i /> Demo mode</strong><small>No live market connection</small></article>
      </div>
      <section className="nepse-layout">
        <article className="panel company-list-panel">
          <SectionTitle title="Company explorer" subtitle="Search and compare example profiles." />
          <label className="search-box"><Icon name="search" size={17} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search company or symbol" /></label>
          <div className="company-list">
            {filtered.map((company) => <button className={`company-list-item ${activeCompany.symbol === company.symbol ? "company-selected" : ""}`} key={company.symbol} onClick={() => setActiveCompany(company)}>
              <span className="company-avatar">{company.symbol.slice(0, 1)}</span><span className="company-item-copy"><strong>{company.symbol}</strong><small>{company.name}</small></span><span className={`change ${company.change > 0 ? "change-up" : "change-down"}`}>{company.change > 0 ? "+" : ""}{company.change}%</span>
              <span className="compare-checkbox" onClick={(e) => { e.stopPropagation(); toggleCompare(company); }} role="checkbox" aria-checked={selected.includes(company.symbol)} aria-label={`Compare ${company.symbol}`}><Icon name={selected.includes(company.symbol) ? "check" : "plus"} size={13} /></span>
            </button>)}
            {filtered.length === 0 && <div className="empty-state">No companies match that search.</div>}
          </div>
          <p className="compare-hint">Select up to 3 companies to compare.</p>
        </article>
        <div className="company-detail-column">
          <article className="panel company-overview">
            <div className="company-detail-head"><div><span className="sector-label">{activeCompany.sector} · SAMPLE PROFILE</span><h2>{activeCompany.name}</h2><span className="company-symbol">{activeCompany.symbol} · Illustrative company overview</span></div><div className="company-price"><strong>रू {activeCompany.price.toLocaleString("en-IN")}</strong><span className={activeCompany.change >= 0 ? "change-up" : "change-down"}>{activeCompany.change > 0 ? "+" : ""}{activeCompany.change}% sample change</span></div></div>
            <div className="company-kpis"><div><span>EPS</span><strong>रू {activeCompany.eps}</strong><small>Per share (sample)</small></div><div><span>P/E ratio</span><strong>{activeCompany.pe}×</strong><small>Sample valuation</small></div><div><span>Book value</span><strong>रू {activeCompany.bookValue}</strong><small>Per share (sample)</small></div></div>
            <div className="history-heading"><div><strong>Illustrative price trend</strong><span>Sample historical movement · not actual trading data</span></div><span className="period-pill">12 months</span></div>
            <CompanyHistory company={activeCompany} />
            <div className="history-source">Demo values only · Historical data integration can be connected to verified NEPSE sources later.</div>
          </article>
          <article className="panel comparison-panel">
            <SectionTitle title="Company comparison" subtitle={selectedCompanies.length ? `Comparing ${selectedCompanies.length} example profiles.` : "Select companies from the explorer to compare."} />
            {selectedCompanies.length === 0 ? <div className="empty-state">Choose a company from the list to begin a comparison.</div> : <div className="comparison-table"><div className="comparison-row comparison-head"><span>Company</span>{selectedCompanies.map((company) => <strong key={company.symbol}>{company.symbol}</strong>)}</div>{[["Price", (company: Company) => `रू ${company.price}`], ["EPS", (company: Company) => `रू ${company.eps}`], ["P/E ratio", (company: Company) => `${company.pe}×`], ["Book value", (company: Company) => `रू ${company.bookValue}`]].map(([label, getValue]) => <div className="comparison-row" key={String(label)}><span>{label as string}</span>{selectedCompanies.map((company) => <strong key={company.symbol}>{(getValue as (company: Company) => string)(company)}</strong>)}</div>)}</div>}
          </article>
        </div>
      </section>
      <p className="educational-disclaimer"><Icon name="help" size={14} /> This page is for financial education and exploration only. It does not provide investment recommendations.</p>
    </>
  );
}

function RiskPage({ records, onNavigate }: { records: FinanceRecord[]; onNavigate: (section: SectionId) => void }) {
  const investments = records.filter((r) => r.kind === "investment");
  const total = investments.reduce((sum, record) => sum + record.amount, 0);
  const groups = [
    { label: "Equity", help: "Stocks can rise and fall with company and market conditions.", tone: "alloc-blue", amount: investments.filter((r) => r.category === "Equity").reduce((s, r) => s + r.amount, 0) },
    { label: "Mutual funds", help: "Pooled investments can spread holdings, but still carry risk.", tone: "alloc-teal", amount: investments.filter((r) => r.category === "Mutual fund").reduce((s, r) => s + r.amount, 0) },
    { label: "Fixed deposits", help: "Typically steadier, but inflation can affect purchasing power.", tone: "alloc-gold", amount: investments.filter((r) => r.category === "Fixed deposit").reduce((s, r) => s + r.amount, 0) },
    { label: "Other assets", help: "Consider how each asset fits alongside your other holdings.", tone: "alloc-lilac", amount: investments.filter((r) => !["Equity", "Mutual fund", "Fixed deposit"].includes(r.category)).reduce((s, r) => s + r.amount, 0) },
  ];
  const categoryValues = groups.filter((group) => group.amount > 0);
  const largest = categoryValues.length ? Math.max(...categoryValues.map((group) => group.amount / total)) : 0;
  const risk = total === 0 ? "Getting started" : largest > 0.7 ? "Concentrated" : categoryValues.length >= 3 ? "More balanced" : "Some concentration";
  return (
    <>
      <div className="page-intro"><p>A few simple indicators to help you understand how your investments are distributed.</p><span className="local-tag"><Icon name="book" size={14} /> Educational, not predictive</span></div>
      <div className="risk-summary-banner"><div className="risk-summary-icon"><Icon name="shield" size={21} /></div><div><span>YOUR PORTFOLIO SNAPSHOT</span><h2>{risk}</h2><p>{total ? "Based on the categories you have recorded. This is a simple snapshot, not a prediction of future performance." : "Add investment records in My finances to see a personalized portfolio snapshot."}</p></div><div className="risk-total"><span>Total recorded</span><strong>{formatNpr(total)}</strong><small>From your local entries</small></div></div>
      <section className="risk-layout">
        <article className="panel risk-allocation-panel">
          <SectionTitle title="Investment allocation" subtitle="See where your recorded investments are held." />
          <div className="risk-bar-list">{groups.map((group) => <div className="risk-asset-row" key={group.label}><div className="risk-asset-title"><span><i className={`legend-dot ${group.tone}`} />{group.label}</span><strong>{formatNpr(group.amount)}</strong></div><div className="risk-track"><i className={group.tone} style={{ width: `${total ? group.amount / total * 100 : 0}%` }} /></div><div className="risk-asset-help"><span>{group.help}</span><b>{total ? Math.round(group.amount / total * 100) : 0}%</b></div></div>)}</div>
          <div className="diversification-note"><Icon name="help" size={16} /><p><strong>Why diversify?</strong> Spreading investments across different types of assets may reduce the impact of a single holding. It can’t eliminate risk or guarantee returns.</p></div>
        </article>
        <article className="panel risk-indicators-panel">
          <SectionTitle title="Risk indicators" subtitle="Simple prompts to reflect on." />
          <div className="risk-indicator"><span className="indicator-icon indicator-amber"><Icon name="circle" size={17} /></span><div><strong>Concentration</strong><p>{largest > 0.7 ? "One asset type represents a large share of your recorded holdings." : "Review how much of your portfolio sits in one asset type."}</p></div><span className="indicator-tag">{largest > 0.7 ? "Review" : "Consider"}</span></div>
          <div className="risk-indicator"><span className="indicator-icon indicator-blue"><Icon name="clock" size={17} /></span><div><strong>Time horizon</strong><p>Money needed soon may have less time to recover from market changes.</p></div><span className="indicator-tag">Reflect</span></div>
          <div className="risk-indicator"><span className="indicator-icon indicator-green"><Icon name="wallet" size={17} /></span><div><strong>Emergency savings</strong><p>Consider keeping accessible savings separate from investments.</p></div><span className="indicator-tag">Helpful</span></div>
          <button className="button button-secondary risk-action" onClick={() => onNavigate("finances")}>Manage my investments <Icon name="arrowRight" size={15} /></button>
        </article>
      </section>
      <div className="risk-disclaimer"><Icon name="shield" size={16} /><p><strong>Important:</strong> This educational tool is not personalized financial advice. It does not predict returns or tell you what to buy or sell. Consider speaking with a qualified financial professional about your circumstances.</p></div>
    </>
  );
}

type ChatMessage = { id: number; role: "assistant" | "user"; text: string };
const starterMessages: ChatMessage[] = [
  { id: 1, role: "assistant", text: "Namaste, Anish! I’m here to help you feel more confident about your finances. Ask me about budgeting, saving, or financial concepts — I’ll keep it simple." },
];
const suggestedQuestions = ["How can I start an emergency fund?", "Help me understand my savings rate", "What does diversification mean?"];

function mockReply(question: string) {
  const query = question.toLowerCase();
  if (query.includes("emergency")) return "A common starting point is to build a small buffer first, then gradually work toward a few months of essential expenses. Keep it somewhere accessible, like a savings account, and set a regular amount that feels realistic for your budget. Everyone’s situation is different, so treat this as general education.";
  if (query.includes("saving rate") || query.includes("savings rate")) return "Your savings rate is the share of your income left after expenses and investments. Based on the demo numbers here, you’re saving about 36% this month. Tracking it over time can help you notice patterns — there’s no single rate that works for everyone.";
  if (query.includes("diversif")) return "Diversification means spreading investments across different assets, sectors, or companies instead of relying heavily on one. It may reduce the effect of a single holding’s performance on your overall portfolio, but it can’t remove market risk or guarantee returns.";
  if (query.includes("budget")) return "A useful first step is to list your take-home income and regular expenses, then choose a savings amount that feels sustainable. Review your spending weekly and adjust gently. A budget is a guide, not a test — your priorities and costs can change.";
  if (query.includes("nepse") || query.includes("stock") || query.includes("company")) return "I can help explain terms like EPS, P/E ratio, or book value using the sample NEPSE profiles in this app. Those figures are illustrative demo data, not verified or live market information. Always check official sources and consider your own circumstances before making decisions.";
  return "That’s a thoughtful question. A helpful place to start is by looking at your income, essential expenses, and goals together. I can share general financial education, but I can’t predict markets or provide personalized investment recommendations. What part would you like to explore first?";
}

function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(starterMessages);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState(["Getting started with saving"]);
  const replyTimer = useRef<number | null>(null);
  function sendMessage(value = input) {
    const text = value.trim();
    if (!text || loading) return;
    setInput("");
    setMessages((current) => [...current, { id: Date.now(), role: "user", text }]);
    setHistory((current) => current[0] === "Getting started with saving" && messages.length === 1 ? [text.slice(0, 29), ...current.slice(1)] : [text.slice(0, 29), ...current].slice(0, 5));
    setLoading(true);
    replyTimer.current = window.setTimeout(() => {
      setMessages((current) => [...current, { id: Date.now() + 1, role: "assistant", text: mockReply(text) }]);
      setLoading(false);
      replyTimer.current = null;
    }, 850);
  }
  function clearChat() {
    if (replyTimer.current !== null) window.clearTimeout(replyTimer.current);
    replyTimer.current = null;
    setMessages(starterMessages);
    setLoading(false);
    setHistory(["New conversation"]);
  }
  return (
    <section className="chat-shell">
      <aside className="chat-history">
        <div className="chat-history-heading"><div><strong>Conversations</strong><span>Your recent chats</span></div><button className="icon-button" aria-label="Start new chat" onClick={clearChat}><Icon name="plus" size={17} /></button></div>
        <button className="chat-history-item chat-history-active"><span className="history-chat-icon"><Icon name="sparkles" size={15} /></span><span>{history[0] ?? "New conversation"}</span><i /></button>
        {history.slice(1).map((item, index) => <button className="chat-history-item" key={`${item}-${index}`} onClick={clearChat}><span className="history-chat-icon"><Icon name="clock" size={15} /></span><span>{item}</span></button>)}
        <div className="chat-history-bottom"><span className="chat-online-dot" /><div><strong>Private by design</strong><small>Your messages aren’t sent to an AI API.</small></div></div>
      </aside>
      <div className="chat-main">
        <div className="chat-header"><div className="chat-assistant-avatar"><Icon name="sparkles" size={18} /></div><div><strong>FinWise assistant</strong><span><i /> Demo assistant · mock replies</span></div><button className="button button-quiet" onClick={clearChat}><Icon name="trash" size={15} /> Clear chat</button></div>
        <div className="chat-messages">
          <div className="chat-date-divider"><span>Today</span></div>
          {messages.map((message) => <div className={`message-row message-${message.role}`} key={message.id}>{message.role === "assistant" && <div className="message-avatar"><Icon name="sparkles" size={15} /></div>}<div className="message-content"><span className="message-author">{message.role === "assistant" ? "FinWise assistant" : "You"}</span><div className="message-bubble">{message.text}</div></div></div>)}
          {loading && <div className="message-row message-assistant"><div className="message-avatar"><Icon name="sparkles" size={15} /></div><div className="message-content"><span className="message-author">FinWise assistant</span><div className="message-bubble typing-indicator"><i /><i /><i /><span>Thinking of a helpful response…</span></div></div></div>}
        </div>
        {messages.length === 1 && <div className="suggested-questions"><span>TRY ASKING</span><div>{suggestedQuestions.map((question) => <button key={question} onClick={() => sendMessage(question)}>{question}<Icon name="arrowRight" size={14} /></button>)}</div></div>}
        <form className="chat-composer" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}><input aria-label="Ask a financial question" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about budgeting, saving, or finance…" /><span className="composer-hint">General financial education</span><button className="send-button" aria-label="Send message" disabled={!input.trim() || loading}><Icon name="send" size={17} /></button></form>
        <div className="chat-footnote">Responses are mock examples for demonstration only — not financial advice.</div>
      </div>
    </section>
  );
}

export default function FinwiseApp() {
  const [active, setActive] = useState<SectionId>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [income, setIncome] = useState(initialIncome);
  const [records, setRecords] = useState<FinanceRecord[]>(initialRecords);
  const [goals, setGoals] = useState<SavingsGoal[]>(initialGoals);
  const summary = useMemo(() => getFinanceSummary(income, records), [income, records]);

  function exportReport() {
    const rows = [["Type", "Description", "Category", "Amount (NPR)", "Date"], ...records.map((record) => [record.kind, record.title, record.category, String(record.amount), record.date])];
    const csv = [rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n"), "", `"Monthly income","${income}"`, `"Monthly expenses","${summary.expenses}"`, `"Savings","${summary.savings}"`, `"Investments","${summary.investments}"`].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "finwise-financial-summary.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="app-frame">
      <Sidebar active={active} onNavigate={setActive} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <main className="main-area">
        <PageHeader active={active} onMenu={() => setMobileOpen(true)} onExport={exportReport} />
        <div className={`page-content page-${active}`}>
          {active === "dashboard" && <Dashboard income={income} records={records} goals={goals} onNavigate={setActive} />}
          {active === "finances" && <FinancePage income={income} setIncome={setIncome} records={records} setRecords={setRecords} goals={goals} setGoals={setGoals} />}
          {active === "nepse" && <NepsePage />}
          {active === "risk" && <RiskPage records={records} onNavigate={setActive} />}
          {active === "chat" && <ChatPage />}
        </div>
      </main>
    </div>
  );
}
